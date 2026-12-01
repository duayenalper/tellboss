import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { isToken, tokenHash } from './staff-credentials';

function encryptionKey(): Buffer | null {
  const value = process.env.ROOM_QR_ENCRYPTION_KEY;
  return value && /^[a-fA-F0-9]{64}$/.test(value) ? Buffer.from(value, 'hex') : null;
}
export const qrKeyConfigured = () => encryptionKey() !== null;

function aad(hotelId: string, roomId: string) {
  return Buffer.from(JSON.stringify([hotelId, roomId]), 'utf8');
}

export function encryptRoomQr(token: string, hotelId: string, roomId: string): string | null {
  const key = encryptionKey();
  if (!key) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(aad(hotelId, roomId));
  const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
}

export function decryptRoomQr(encrypted: string, hash: string, hotelId: string, roomId: string): string | null {
  const key = encryptionKey();
  if (!key) return null;
  try {
    const parts = encrypted.split('.');
    if (parts.length !== 3) return null;
    const [iv, tag, ciphertext] = parts.map((part) => Buffer.from(part, 'base64url'));
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(aad(hotelId, roomId));
    decipher.setAuthTag(tag);
    const token = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    return isToken(token) && tokenHash(token) === hash ? token : null;
  } catch {
    return null;
  }
}
