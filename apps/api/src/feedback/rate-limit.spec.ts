import { describe, expect, it } from 'vitest'
import { SlidingWindowRateLimiter } from './rate-limit'

describe('SlidingWindowRateLimiter', () => {
  it('allows up to limit then blocks within window', () => {
    const lim = new SlidingWindowRateLimiter(3, 1000)
    const t0 = 1_000_000
    expect(lim.allow('a', t0)).toBe(true)
    expect(lim.allow('a', t0 + 1)).toBe(true)
    expect(lim.allow('a', t0 + 2)).toBe(true)
    expect(lim.allow('a', t0 + 3)).toBe(false)
    expect(lim.allow('b', t0 + 3)).toBe(true)
    expect(lim.allow('a', t0 + 1001)).toBe(true)
  })
})
