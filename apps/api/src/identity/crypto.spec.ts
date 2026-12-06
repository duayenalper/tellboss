import { describe, expect, it } from 'vitest'
import { hashPassword, hashToken, newOpaqueToken, verifyPassword } from './crypto'

describe('identity crypto', () => {
  it('hashes passwords with argon2id verify', async () => {
    const hash = await hashPassword('correct-horse-battery')
    expect(await verifyPassword(hash, 'correct-horse-battery')).toBe(true)
    expect(await verifyPassword(hash, 'wrong')).toBe(false)
  })

  it('opaque tokens are unique and hash stably', () => {
    const a = newOpaqueToken()
    const b = newOpaqueToken()
    expect(a).not.toEqual(b)
    expect(hashToken(a)).toEqual(hashToken(a))
    expect(hashToken(a)).not.toEqual(hashToken(b))
  })
})
