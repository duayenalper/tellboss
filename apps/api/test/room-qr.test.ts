import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { newToken, tokenHash } from '../src/staff-credentials';
import { decryptRoomQr, encryptRoomQr, qrKeyConfigured } from '../src/room-qr-crypto';
import { resolveRoomQr } from '../src/room-qr-resolution';

test('encrypted card can be reprinted with the same key and room scope', () => {
  const previous = process.env.ROOM_QR_ENCRYPTION_KEY;
  try {
    process.env.ROOM_QR_ENCRYPTION_KEY = randomBytes(32).toString('hex');
    const token = newToken();
    const encrypted = encryptRoomQr(token, 'hotel-a', 'room-a');
    assert.ok(encrypted && encrypted !== token);
    assert.equal(qrKeyConfigured(), true);
    assert.equal(decryptRoomQr(encrypted, tokenHash(token), 'hotel-a', 'room-a'), token);
    assert.equal(decryptRoomQr(encrypted, tokenHash(token), 'hotel-b', 'room-a'), null);
    delete process.env.ROOM_QR_ENCRYPTION_KEY;
    assert.equal(qrKeyConfigured(), false);
    assert.equal(decryptRoomQr(encrypted, tokenHash(token), 'hotel-a', 'room-a'), null);
  } finally {
    if (previous === undefined) delete process.env.ROOM_QR_ENCRYPTION_KEY;
    else process.env.ROOM_QR_ENCRYPTION_KEY = previous;
  }
});

test('room resolution admits only an unrevoked card of an active room', async () => {
  const key = newToken();
  const record = { hotelId: 'a', roomId: 'room-a', revokedAt: null as Date | null,
    room: { active: true, code: '304', hotel: { name: 'Sentetik Otel A' } } };
  const db = { roomQr: { findUnique: async ({ where }: { where: { keyHash: string } }) =>
    where.keyHash === tokenHash(key) ? record : null } } as unknown as Prisma.TransactionClient;
  assert.deepEqual(await resolveRoomQr(db, key), { kind: 'OPEN', hotelId: 'a', roomId: 'room-a', hotelName: 'Sentetik Otel A', roomCode: '304' });
  record.revokedAt = new Date();
  assert.deepEqual(await resolveRoomQr(db, key), { kind: 'UNAVAILABLE' });
  record.revokedAt = null; record.room.active = false;
  assert.deepEqual(await resolveRoomQr(db, key), { kind: 'UNAVAILABLE' });
  assert.deepEqual(await resolveRoomQr(db, newToken()), { kind: 'INVALID' });
  assert.deepEqual(await resolveRoomQr(db, 'unknown'), { kind: 'INVALID' });
});
