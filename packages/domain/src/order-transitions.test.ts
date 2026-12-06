import { describe, expect, it } from 'vitest'
import { canTransitionOrder, ORDER_TRANSITIONS } from './index'

describe('order status machine', () => {
  it('allows the happy path', () => {
    expect(canTransitionOrder('RECEIVED', 'PREPARING')).toBe(true)
    expect(canTransitionOrder('PREPARING', 'READY')).toBe(true)
    expect(canTransitionOrder('READY', 'COMPLETED')).toBe(true)
  })

  it('allows cancel from open states only', () => {
    expect(canTransitionOrder('RECEIVED', 'CANCELLED')).toBe(true)
    expect(canTransitionOrder('PREPARING', 'CANCELLED')).toBe(true)
    expect(canTransitionOrder('READY', 'CANCELLED')).toBe(true)
    expect(canTransitionOrder('COMPLETED', 'CANCELLED')).toBe(false)
    expect(canTransitionOrder('CANCELLED', 'RECEIVED')).toBe(false)
  })

  it('rejects skips and terminal reopen', () => {
    expect(canTransitionOrder('RECEIVED', 'READY')).toBe(false)
    expect(canTransitionOrder('RECEIVED', 'COMPLETED')).toBe(false)
    expect(canTransitionOrder('COMPLETED', 'PREPARING')).toBe(false)
    expect(ORDER_TRANSITIONS.COMPLETED).toEqual([])
    expect(ORDER_TRANSITIONS.CANCELLED).toEqual([])
  })
})
