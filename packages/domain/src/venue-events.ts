/** Venue-scoped event names for loyalty / analytics (ADR-007). */

export const VENUE_EVENT_TYPES = [
  'order.created',
  'order.status_changed',
  'request.created',
  'request.status_changed',
  'feedback.received',
  'visit.opened',
] as const

export type VenueEventType = (typeof VENUE_EVENT_TYPES)[number]

export const VENUE_EVENTS = {
  ORDER_CREATED: 'order.created',
  ORDER_STATUS_CHANGED: 'order.status_changed',
  REQUEST_CREATED: 'request.created',
  REQUEST_STATUS_CHANGED: 'request.status_changed',
  FEEDBACK_RECEIVED: 'feedback.received',
  VISIT_OPENED: 'visit.opened',
} as const satisfies Record<string, VenueEventType>

export function isVenueEventType(value: string): value is VenueEventType {
  return (VENUE_EVENT_TYPES as readonly string[]).includes(value)
}

/** Events that may later feed a `loyalty` flag consumer. */
export const LOYALTY_SOURCE_EVENTS: readonly VenueEventType[] = [
  VENUE_EVENTS.ORDER_CREATED,
  VENUE_EVENTS.ORDER_STATUS_CHANGED,
  VENUE_EVENTS.REQUEST_CREATED,
  VENUE_EVENTS.VISIT_OPENED,
]
