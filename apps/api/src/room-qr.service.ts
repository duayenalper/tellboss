import { availableCategories } from './operation-routing';
import { HttpException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { GuestRoomContext, RoomQrSnapshot } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { StaffService } from './staff.service';
import { newToken, tokenHash } from './staff-credentials';
import { decryptRoomQr, encryptRoomQr, qrKeyConfigured } from './room-qr-crypto';
import { resolveRoomQr } from './room-qr-resolution';

type Db = Prisma.TransactionClient;
function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

@Injectable()
export class RoomQrService {
  constructor(private readonly prisma: PrismaService, private readonly staff: StaffService) {}

  private async snapshot(db: Db, hotelId: string, roomId: string): Promise<RoomQrSnapshot> {
    const room = await db.room.findFirst({
      where: { hotelId, id: roomId },
      select: { id: true, code: true, active: true, hotel: { select: { name: true, guestLanguage: true, receptionInstruction: true } } },
    });
    if (!room) fail('OPERATION_NOT_FOUND', 404);
    const card = room.active ? await db.roomQr.findFirst({
      where: { hotelId, roomId, revokedAt: null },
      select: { keyHash: true, encryptedKey: true, createdAt: true },
    }) : null;
    return {
      roomId: room.id, hotelName: room.hotel.name, roomCode: room.code, roomActive: room.active,
      guestLanguage: room.hotel.guestLanguage === 'en' ? 'en' : 'tr', receptionInstruction: room.hotel.receptionInstruction,
      keyConfigured: qrKeyConfigured(),
      activeCard: card ? { key: decryptRoomQr(card.encryptedKey, card.keyHash, hotelId, roomId), createdAt: card.createdAt.toISOString() } : null,
    };
  }

  async read(authorization: string | undefined, hotelId: string | undefined, roomId: string) {
    return this.staff.withScope(authorization, 'operations.manage', hotelId ?? '', (db, scope) =>
      this.snapshot(db, scope.hotelId, roomId));
  }

  async change(authorization: string | undefined, roomId: string, value: unknown): Promise<RoomQrSnapshot> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
    const input = value as Record<string, unknown>;
    if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 ||
        !roomId || roomId.length > 128 || typeof input.action !== 'string' ||
        !['create', 'rotate', 'revoke'].includes(input.action)) fail('INVALID_INPUT', 400);
    return this.staff.withScope(authorization, 'operations.manage', input.hotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      const room = await db.room.findFirst({ where: { hotelId, id: roomId }, select: { active: true } });
      if (!room) fail('OPERATION_NOT_FOUND', 404);
      const where = { hotelId, roomId, revokedAt: null };
      if (input.action === 'revoke') {
        await db.roomQr.updateMany({ where, data: { revokedAt: new Date() } });
        return this.snapshot(db, hotelId, roomId);
      }
      if (!room.active) fail('ROOM_INACTIVE', 409);
      const current = await db.roomQr.findFirst({ where, select: { id: true } });
      if (input.action === 'create' && current) return this.snapshot(db, hotelId, roomId);
      if (input.action === 'rotate' && !current) fail('QR_NOT_ACTIVE', 409);
      const token = newToken();
      const encryptedKey = encryptRoomQr(token, hotelId, roomId);
      if (!encryptedKey) fail('QR_CONFIG_REQUIRED', 503);
      // Same serializable transaction; the partial unique index is the final
      // guarantee that an old card and a replacement cannot both be active.
      await db.roomQr.updateMany({ where, data: { revokedAt: new Date() } });
      await db.roomQr.create({ data: { hotelId, roomId, keyHash: tokenHash(token), encryptedKey } });
      return this.snapshot(db, hotelId, roomId);
    });
  }

  async savePresentation(authorization: string | undefined, roomId: string, value: unknown): Promise<RoomQrSnapshot> {
    const v = value as Record<string, unknown> | null;
    const language = (x: unknown): x is 'tr' | 'en' => x === 'tr' || x === 'en';
    const instruction = (x: unknown): x is string | null => x === null || typeof x === 'string' && x.length <= 300 && !x.includes('\u0000');
    if (typeof v?.hotelId !== 'string' || !v.hotelId || !roomId || !language(v.guestLanguage) ||
        !language(v.expectedGuestLanguage) || !instruction(v.receptionInstruction) || !instruction(v.expectedReceptionInstruction)) fail('INVALID_INPUT', 400);
    const hotelId = v.hotelId, guestLanguage = v.guestLanguage, receptionInstruction = v.receptionInstruction?.trim() || null;
    const expectedGuestLanguage = v.expectedGuestLanguage, expectedReceptionInstruction = v.expectedReceptionInstruction;
    return this.staff.withScope(authorization, 'operations.manage', hotelId, async (db, scope) => {
      if (!await db.room.findFirst({ where: { hotelId: scope.hotelId, id: roomId }, select: { id: true } })) fail('OPERATION_NOT_FOUND', 404);
      const updated = await db.hotel.updateMany({ where: { id: scope.hotelId, guestLanguage: expectedGuestLanguage, receptionInstruction: expectedReceptionInstruction },
        data: { guestLanguage, receptionInstruction } });
      if (!updated.count) fail('OPERATION_CONFLICT', 409);
      return this.snapshot(db, scope.hotelId, roomId);
    });
  }

  async guestContext(value: unknown): Promise<GuestRoomContext> {
    const key = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).key : undefined;
    return this.prisma.$transaction(async (tx) => {
      const resolved = await resolveRoomQr(tx, key);
      if (resolved.kind === 'INVALID') fail('QR_INVALID', 404);
      if (resolved.kind !== 'OPEN') fail('QR_UNAVAILABLE', 410);
      const categories = await availableCategories(tx, resolved.hotelId);
      const hotel = await tx.hotel.findUniqueOrThrow({ where: { id: resolved.hotelId }, select: { guestLanguage: true, receptionInstruction: true } });
      // Public projection only. No room/hotel internal IDs, target, staff or history.
      return { hotelName: resolved.hotelName, roomCode: resolved.roomCode, context: 'CREATE_REQUEST', categories, guestLanguage: hotel.guestLanguage === 'en' ? 'en' : 'tr', receptionInstruction: hotel.receptionInstruction };
    }, { isolationLevel: 'RepeatableRead' });
  }
}
