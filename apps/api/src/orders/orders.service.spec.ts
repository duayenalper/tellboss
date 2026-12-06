import { describe, expect, it } from 'vitest'
import { canTransitionOrder } from '@tellboss/domain'

/** Pure contract mirrors used by OrdersService.transition */
describe('orders service transition contract', () => {
  it('matches domain machine for staff transitions', () => {
    expect(canTransitionOrder('RECEIVED', 'PREPARING')).toBe(true)
    expect(canTransitionOrder('READY', 'COMPLETED')).toBe(true)
    expect(canTransitionOrder('RECEIVED', 'COMPLETED')).toBe(false)
  })
})
