import { describe, expect, it } from 'vitest'
import { EntitlementsService } from './entitlements.service'

describe('EntitlementsService', () => {
  const svc = new EntitlementsService()

  it('denies ordering on standart', () => {
    expect(svc.assert('standart', 'cafe', 'ordering')).toBe(false)
  })

  it('allows room_service only on premium hotel', () => {
    expect(svc.assert('premium', 'hotel', 'room_service')).toBe(true)
    expect(svc.assert('plus', 'hotel', 'room_service')).toBe(false)
    expect(svc.assert('premium', 'cafe', 'room_service')).toBe(false)
  })

  it('allows loyalty only on premium (both verticals)', () => {
    expect(svc.assert('premium', 'cafe', 'loyalty')).toBe(true)
    expect(svc.assert('premium', 'hotel', 'loyalty')).toBe(true)
    expect(svc.assert('plus', 'cafe', 'loyalty')).toBe(false)
    expect(svc.assert('standart', 'hotel', 'loyalty')).toBe(false)
  })
})
