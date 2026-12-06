import { describe, expect, it } from 'vitest'
import { featuresFor, featuresMatchPlan, hasFeature, sortedFeatures } from './entitlements'

describe('entitlements matrix', () => {
  it('standart is menu + email only for both verticals', () => {
    expect([...featuresFor('standart', 'cafe')].sort()).toEqual(['email_feedback', 'menu'])
    expect(hasFeature('standart', 'hotel', 'ordering')).toBe(false)
    expect(hasFeature('standart', 'hotel', 'room_requests')).toBe(false)
  })

  it('plus cafe gets ordering board, not room_requests', () => {
    expect(hasFeature('plus', 'cafe', 'ordering')).toBe(true)
    expect(hasFeature('plus', 'cafe', 'kitchen_board')).toBe(true)
    expect(hasFeature('plus', 'cafe', 'request_queue')).toBe(true)
    expect(hasFeature('plus', 'cafe', 'room_requests')).toBe(false)
    expect(hasFeature('plus', 'cafe', 'guest_portal')).toBe(false)
  })

  it('plus hotel gets room queue, not cafe ordering', () => {
    expect(hasFeature('plus', 'hotel', 'room_requests')).toBe(true)
    expect(hasFeature('plus', 'hotel', 'department_queue')).toBe(true)
    expect(hasFeature('plus', 'hotel', 'ordering')).toBe(false)
    expect(hasFeature('plus', 'hotel', 'room_service')).toBe(false)
  })

  it('premium unlocks vertical extras', () => {
    expect(hasFeature('premium', 'cafe', 'sold_out')).toBe(true)
    expect(hasFeature('premium', 'cafe', 'i18n')).toBe(true)
    expect(hasFeature('premium', 'cafe', 'loyalty')).toBe(true)
    expect(hasFeature('premium', 'hotel', 'guest_portal')).toBe(true)
    expect(hasFeature('premium', 'hotel', 'room_service')).toBe(true)
    expect(hasFeature('premium', 'hotel', 'loyalty')).toBe(true)
    expect(hasFeature('premium', 'hotel', 'ordering')).toBe(false)
    expect(hasFeature('plus', 'cafe', 'loyalty')).toBe(false)
    expect(hasFeature('standart', 'cafe', 'loyalty')).toBe(false)
  })

  it('featuresMatchPlan rejects drift and accepts exact matrix', () => {
    const cafePremium = sortedFeatures('premium', 'cafe')
    expect(featuresMatchPlan('premium', 'cafe', cafePremium)).toBe(true)
    expect(featuresMatchPlan('premium', 'cafe', cafePremium.filter((f) => f !== 'deal'))).toBe(
      false,
    )
    expect(featuresMatchPlan('plus', 'cafe', cafePremium)).toBe(false)
  })
})
