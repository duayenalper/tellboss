import type { Prisma } from '@prisma/client';
import { isToken, tokenHash } from './staff-credentials';

export type RoomQrResolution =
  | { kind: 'OPEN'; hotelId: string; roomId: string; hotelName: string; roomCode: string }
  | { kind: 'INVALID' | 'UNAVAILABLE' };

// R1.Y3.A1 must resolve again inside the request write transaction. The QR
// identifies an opening context only; it is not a room history/tracking key.
export async function resolveRoomQr(db: Prisma.TransactionClient, key: unknown): Promise<RoomQrResolution> {
  if (!isToken(key)) return { kind: 'INVALID' };
  const card = await db.roomQr.findUnique({
    where: { keyHash: tokenHash(key) },
    select: { hotelId: true, roomId: true, revokedAt: true,
      room: { select: { active: true, code: true, hotel: { select: { name: true, accessEndedAt: true } } } } },
  });
  if (!card) return { kind: 'INVALID' };
  if (card.revokedAt || !card.room.active || card.room.hotel.accessEndedAt) return { kind: 'UNAVAILABLE' };
  return { kind: 'OPEN', hotelId: card.hotelId, roomId: card.roomId, hotelName: card.room.hotel.name, roomCode: card.room.code };
}
