import { describe, expect, it } from 'vitest'
import { canTransitionRequest, REQUEST_TRANSITIONS } from './index'

describe('request status machine', () => {
  it('allows happy path and cancel from open states', () => {
    expect(canTransitionRequest('OPEN', 'IN_PROGRESS')).toBe(true)
    expect(canTransitionRequest('IN_PROGRESS', 'RESOLVED')).toBe(true)
    expect(canTransitionRequest('OPEN', 'CANCELLED')).toBe(true)
    expect(canTransitionRequest('IN_PROGRESS', 'CANCELLED')).toBe(true)
  })

  it('rejects skips and terminal reopen', () => {
    expect(canTransitionRequest('OPEN', 'RESOLVED')).toBe(false)
    expect(canTransitionRequest('RESOLVED', 'OPEN')).toBe(false)
    expect(canTransitionRequest('CANCELLED', 'IN_PROGRESS')).toBe(false)
    expect(REQUEST_TRANSITIONS.RESOLVED).toEqual([])
    expect(REQUEST_TRANSITIONS.CANCELLED).toEqual([])
  })
})
