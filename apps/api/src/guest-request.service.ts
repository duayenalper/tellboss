import { HttpException, Injectable } from '@nestjs/common';
import { Prisma, type RequestLanguage, type RequestChannel } from '@prisma/client';
import type { GuestRequestReceipt } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { resolveRoomQr } from './room-qr-resolution';
import { resolveCategoryTarget } from './operation-routing';
import { createTracking, trackingReceipt } from './request-tracking';
import { snapshotTiming } from './request-timing';
import { tokenHash } from './staff-credentials';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

type OpeningIntent = { key: unknown; requestKeyHash: string; categoryId: string; language: RequestLanguage; note: string | null };

export function parseOpeningIntent(value: unknown): OpeningIntent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
  const body = value as Record<string, unknown>;
  if (typeof body.requestKey !== 'string' || !/^[a-f0-9]{32}$/.test(body.requestKey) ||
      typeof body.categoryId !== 'string' || !body.categoryId || body.categoryId.length > 128 ||
      (body.language !== 'tr' && body.language !== 'en') ||
      (body.note != null && (typeof body.note !== 'string' || body.note.length > 500 || body.note.includes('\u0000')))) {
    fail('INVALID_INPUT', 400);
  }
  return {
    key: body.key, requestKeyHash: tokenHash(body.requestKey), categoryId: body.categoryId,
    language: body.language === 'tr' ? 'TR' : 'EN',
    note: typeof body.note === 'string' ? body.note.trim() || null : null,
  };
}

// Only immutable opening content participates in idempotency; routing and
// later status changes cannot convert a retry into a second request.
export function sameOpeningContent(
  existing: { categoryId: string; language: RequestLanguage; note: string | null },
  intent: Pick<OpeningIntent, 'categoryId' | 'language' | 'note'>,
): boolean {
  return existing.categoryId === intent.categoryId && existing.language === intent.language && existing.note === intent.note;
}

const receipt = (openedAt: Date, tracking: GuestRequestReceipt['tracking']): GuestRequestReceipt => ({ accepted: true, openedAt: openedAt.toISOString(), tracking });

// Every new opening uses the same routing, timing snapshot, event and tracking transaction.
export async function createRequest(db: Prisma.TransactionClient, input: {
  hotelId: string; roomId: string; categoryId: string; language: RequestLanguage; note: string | null;
  requestKeyHash: string; channel: RequestChannel; openedByUserId?: string;
}) {
  const { hotelId, roomId, categoryId, openedByUserId } = input;
  const category = await db.category.findFirst({ where: { hotelId, id: categoryId, active: true }, select: { id: true } });
  if (!category) fail('CATEGORY_UNAVAILABLE', 409);
  const target = await resolveCategoryTarget(db, hotelId, category.id);
  if ((target.kind !== 'PRIMARY' && target.kind !== 'FALLBACK') || !target.departmentId) fail('TARGET_UNAVAILABLE', 409);
  const timing = await snapshotTiming(db, hotelId, category.id);
  const openedAt = new Date();
  const request = await db.request.create({ data: { ...input, hotelId, roomId, categoryId: category.id, targetDepartmentId: target.departmentId,
    ...timing, status: 'OPEN', openedAt, updatedAt: openedAt }, select: { id: true, openedAt: true } });
  await db.requestEvent.create({ data: { hotelId, requestId: request.id, type: 'OPENED', occurredAt: openedAt,
    actorUserId: openedByUserId ?? null, toDepartmentId: target.departmentId, toDepartmentName: target.departmentName } });
  const tracking = createTracking(hotelId, request.id, openedAt);
  await db.requestTracking.create({ data: { hotelId, requestId: request.id, keyHash: tracking.keyHash, encryptedKey: tracking.encryptedKey, expiresAt: tracking.expiresAt } });
  return { requestId: request.id, openedAt: request.openedAt, tracking: { key: tracking.key, expiresAt: tracking.expiresAt.toISOString() } };
}

@Injectable()
export class GuestRequestService {
  constructor(private readonly prisma: PrismaService) {}

  async open(value: unknown): Promise<GuestRequestReceipt> {
    const intent = parseOpeningIntent(value);
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        return await this.prisma.$transaction(async (tx) => {
          const room = await resolveRoomQr(tx, intent.key);
          if (room.kind === 'INVALID') fail('QR_INVALID', 404);
          if (room.kind !== 'OPEN') fail('QR_UNAVAILABLE', 410);

          const { hotelId, roomId } = room;
          const existing = await tx.request.findUnique({
            where: { hotelId_roomId_requestKeyHash: { hotelId, roomId, requestKeyHash: intent.requestKeyHash } },
            select: { categoryId: true, language: true, note: true, openedAt: true, id: true, tracking: true },
          });
          if (existing) {
            if (!sameOpeningContent(existing, intent)) fail('REQUEST_KEY_CONFLICT', 409);
            return receipt(existing.openedAt, trackingReceipt(existing.tracking, hotelId, existing.id));
          }

          const created = await createRequest(tx, { hotelId, roomId, categoryId: intent.categoryId, language: intent.language,
            note: intent.note, requestKeyHash: intent.requestKeyHash, channel: 'QR' });
          return receipt(created.openedAt, created.tracking);
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 10000 });
      } catch (error) {
        // A concurrent transaction may win the unique-index race. Start a new
        // transaction and resolve the same key/content against the committed row.
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            (error.code === 'P2002' || error.code === 'P2034')) continue;
        throw error;
      }
    }
    return fail('DATABASE_UNAVAILABLE', 503);
  }
}
