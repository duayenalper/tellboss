import { HttpException, Injectable } from '@nestjs/common';
import { Prisma, type RequestLanguage } from '@prisma/client';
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

          const category = await tx.category.findFirst({
            where: { hotelId, id: intent.categoryId, active: true }, select: { id: true },
          });
          if (!category) fail('CATEGORY_UNAVAILABLE', 409);
          const target = await resolveCategoryTarget(tx, hotelId, category.id);
          if ((target.kind !== 'PRIMARY' && target.kind !== 'FALLBACK') || !target.departmentId) fail('TARGET_UNAVAILABLE', 409);

          const timing = await snapshotTiming(tx, hotelId, category.id);
          const openedAt = new Date();
          const request = await tx.request.create({
            data: {
              hotelId, roomId, categoryId: category.id, targetDepartmentId: target.departmentId, ...timing,
              requestKeyHash: intent.requestKeyHash, channel: 'QR', language: intent.language,
              note: intent.note, status: 'OPEN', openedAt, updatedAt: openedAt,
            },
            select: { id: true, openedAt: true },
          });
          await tx.requestEvent.create({
            data: { hotelId, requestId: request.id, type: 'OPENED', occurredAt: request.openedAt },
          });
          const tracking = createTracking(hotelId, request.id, request.openedAt);
          await tx.requestTracking.create({ data: {
            hotelId, requestId: request.id, keyHash: tracking.keyHash, encryptedKey: tracking.encryptedKey, expiresAt: tracking.expiresAt,
          } });
          return receipt(request.openedAt, { key: tracking.key, expiresAt: tracking.expiresAt.toISOString() });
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
