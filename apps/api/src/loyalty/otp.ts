import { createHash, randomInt } from 'node:crypto'
import { hashToken } from '../identity/crypto'

export const GUEST_COOKIE = 'tb_guest'
export const OTP_TTL_MS = 10 * 60 * 1000
export const OTP_MAX_ATTEMPTS = 5
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

/** 6-digit numeric OTP; never log plaintext outside mail transport. */
export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0')
}

export function hashOtpCode(code: string, venueId: string, email: string): string {
  return createHash('sha256')
    .update(`${venueId}:${email}:${code.trim()}`)
    .digest('hex')
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export { hashToken }
