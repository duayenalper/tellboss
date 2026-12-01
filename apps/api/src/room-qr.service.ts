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
      select: { id: true, code: true, active: true, hotel: { select: { name: true } } },
    });
    if (!room) fail('OPERATION_NOT_FOUND', 404);
    const card = room.active ? await db.roomQr.findFirst({
      where: { hotelId, roomId, revokedAt: null },
      select: { keyHash: true, encryptedKey: true, createdAt: true },
    }) : null;
    return {
      roomId: room.id, hotelName: room.hotel.name, roomCode: room.code, roomActive: room.active,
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

  async guestContext(value: unknown): Promise<GuestRoomContext> {
    const key = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).key : undefined;
    return this.prisma.$transaction(async (tx) => {
      const resolved = await resolveRoomQr(tx, key);
      if (resolved.kind === 'INVALID') fail('QR_INVALID', 404);
      if (resolved.kind !== 'OPEN') fail('QR_UNAVAILABLE', 410);
      const categories = await tx.category.findMany({
        where: { hotelId: resolved.hotelId, active: true },
        select: { id: true, name: true }, orderBy: { nameKey: 'asc' },
      });
      // Public projection only. No room/hotel internal IDs, target, staff or history.
      return { hotelName: resolved.hotelName, roomCode: resolved.roomCode, context: 'CREATE_REQUEST', categories };
    }, { isolationLevel: 'RepeatableRead' });
  }
}
