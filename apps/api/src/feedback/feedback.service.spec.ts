import { describe, expect, it } from 'vitest'
import { hashIp } from './feedback.service'

describe('hashIp', () => {
  it('returns null for empty and stable hex for ip', () => {
    expect(hashIp(null)).toBeNull()
    expect(hashIp(undefined)).toBeNull()
    const a = hashIp('1.2.3.4')
    const b = hashIp('1.2.3.4')
    expect(a).toMatch(/^[a-f0-9]{32}$/)
    expect(a).toBe(b)
    expect(hashIp('5.6.7.8')).not.toBe(a)
  })
})
