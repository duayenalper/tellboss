import { describe, expect, it } from 'vitest'
import { generateOtpCode, hashOtpCode, isValidEmail, normalizeEmail } from './otp'

describe('guest otp helpers', () => {
  it('normalizes and validates email', () => {
    expect(normalizeEmail('  A@B.Co ')).toBe('a@b.co')
    expect(isValidEmail('a@b.co')).toBe(true)
    expect(isValidEmail('not-an-email')).toBe(false)
  })

  it('hashes OTP with venue+email binding', () => {
    const a = hashOtpCode('123456', 'v1', 'a@b.co')
    const b = hashOtpCode('123456', 'v1', 'a@b.co')
    const c = hashOtpCode('123456', 'v2', 'a@b.co')
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })

  it('generates 6-digit codes', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateOtpCode()).toMatch(/^\d{6}$/)
    }
  })
})
