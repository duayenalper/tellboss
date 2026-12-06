import { describe, expect, it } from 'vitest'
import {
  isVenueEventType,
  LOYALTY_SOURCE_EVENTS,
  VENUE_EVENTS,
  VENUE_EVENT_TYPES,
} from './venue-events'

describe('venue events contract', () => {
  it('lists stable loyalty-facing names', () => {
    expect(VENUE_EVENT_TYPES).toContain('order.created')
    expect(VENUE_EVENT_TYPES).toContain('visit.opened')
    expect(VENUE_EVENTS.VISIT_OPENED).toBe('visit.opened')
    expect(LOYALTY_SOURCE_EVENTS).toContain(VENUE_EVENTS.ORDER_CREATED)
  })

  it('validates event type strings', () => {
    expect(isVenueEventType('order.created')).toBe(true)
    expect(isVenueEventType('loyalty.points')).toBe(false)
  })
})
