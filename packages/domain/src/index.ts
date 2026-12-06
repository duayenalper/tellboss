/** Saf domain sabitleri — DB yok (ADR / master plan). */

export type { PlanId, Vertical, OrderStatus, RequestStatus } from './types'
export type { FeatureFlag } from './entitlements'
export {
  featuresFor,
  featuresMatchPlan,
  hasFeature,
  sortedFeatures,
} from './entitlements'
export {
  isVenueEventType,
  LOYALTY_SOURCE_EVENTS,
  VENUE_EVENTS,
  VENUE_EVENT_TYPES,
} from './venue-events'
export type { VenueEventType } from './venue-events'
export {
  LOYALTY_LEDGER_REASONS,
  LOYALTY_REWARDS,
} from './loyalty-rewards'
export type { LoyaltyLedgerReason } from './loyalty-rewards'

import type { OrderStatus, RequestStatus } from './types'

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  RECEIVED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
}

export const REQUEST_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  OPEN: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['RESOLVED', 'CANCELLED'],
  RESOLVED: [],
  CANCELLED: [],
}

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to)
}

export function canTransitionRequest(from: RequestStatus, to: RequestStatus): boolean {
  return REQUEST_TRANSITIONS[from].includes(to)
}
