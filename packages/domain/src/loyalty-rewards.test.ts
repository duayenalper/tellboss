import { describe, expect, it } from 'vitest'
import { LOYALTY_LEDGER_REASONS, LOYALTY_REWARDS } from './loyalty-rewards'

describe('loyalty rewards stub', () => {
  it('keeps welcome and order reward constants', () => {
    expect(LOYALTY_REWARDS.WELCOME_STAMPS).toBe(1)
    expect(LOYALTY_REWARDS.ORDER_COMPLETED_POINTS).toBe(10)
    expect(LOYALTY_LEDGER_REASONS.ORDER_COMPLETED).toBe('order_completed')
  })
})
