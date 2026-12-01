import { HttpException } from '@nestjs/common';
import { newToken, tokenHash } from './staff-credentials';
import { encryptRoomQr, decryptRoomQr } from './room-qr-crypto';

export type TrackingRecord = { keyHash: string; encryptedKey: string; expiresAt: Date; revokedAt: Date | null };

export function trackingLifetimeMs(): number {
  const hours = Number(process.env.GUEST_TRACKING_TTL_HOURS ?? '168');
  if (!Number.isSafeInteger(hours) || hours < 1 || hours > 8760) {
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
  return hours * 3600000;
}

export function trackingActive(record: TrackingRecord | null, now = new Date()): record is TrackingRecord {
  return Boolean(record && !record.revokedAt && record.expiresAt > now);
}

// Same protected encryption root, with distinct authenticated context from room cards.
const trackingContext = (id: string) => 'request-tracking:' + id;

export function createTracking(hotelId: string, requestId: string, openedAt: Date) {
  const key = newToken();
  const encryptedKey = encryptRoomQr(key, hotelId, trackingContext(requestId));
  if (!encryptedKey) throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  return { key, encryptedKey, keyHash: tokenHash(key), expiresAt: new Date(openedAt.getTime() + trackingLifetimeMs()) };
}

export function trackingReceipt(record: TrackingRecord | null, hotelId: string, requestId: string) {
  if (!trackingActive(record)) return null;
  const key = decryptRoomQr(record.encryptedKey, record.keyHash, hotelId, trackingContext(requestId));
  if (!key) throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  return { key, expiresAt: record.expiresAt.toISOString() };
}
