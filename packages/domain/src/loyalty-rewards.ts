/** Stub loyalty rewards (ADR-007 post-MVP). Real CRM later. */

export const LOYALTY_REWARDS = {
  WELCOME_STAMPS: 1,
  WELCOME_POINTS: 0,
  CHECK_IN_STAMPS: 1,
  ORDER_COMPLETED_POINTS: 10,
  ORDER_COMPLETED_STAMPS: 1,
} as const

export const LOYALTY_LEDGER_REASONS = {
  WELCOME: 'welcome',
  CHECK_IN: 'check_in',
  ORDER_COMPLETED: 'order_completed',
} as const

export type LoyaltyLedgerReason =
  (typeof LOYALTY_LEDGER_REASONS)[keyof typeof LOYALTY_LEDGER_REASONS]
