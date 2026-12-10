import { describe, expect, it, vi } from 'vitest'
import { AuthService } from './auth.service'

describe('founder venue identifier', () => {
  it.each(['', 'test/cafe', 'test cafe', ' test', 'test?cafe'])('rejects an invalid URL segment before creating records: %j', async slug => {
    const transaction = vi.fn()
    const auth = new AuthService({ $transaction: transaction } as never)
    await expect(auth.founderBootstrap({
      orgName: 'Synthetic organization',
      venueName: 'Synthetic cafe',
      slug,
      vertical: 'cafe',
      plan: 'standart',
      ownerEmail: 'synthetic@example.invalid',
      ownerPassword: 'local-test-password',
    })).rejects.toThrow('invalid_venue_slug')
    expect(transaction).not.toHaveBeenCalled()
  })
})
