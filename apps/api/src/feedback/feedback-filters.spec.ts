import { describe, expect, it } from 'vitest'
import { feedbackQuery } from './feedback-filters'

describe('feedback filters', () => {
  it('converts a local calendar date to inclusive/exclusive UTC bounds', () => {
    expect(feedbackQuery({ from: '2026-12-10', to: '2026-12-10' }, 'Europe/Istanbul').where.createdAt).toEqual({ gte: new Date('2026-12-09T21:00:00Z'), lt: new Date('2026-12-10T21:00:00Z') })
  })
  it('rejects invalid calendar and pagination values', () => {
    expect(() => feedbackQuery({ from: '2026-02-30' }, 'UTC')).toThrow('invalid_date')
    expect(() => feedbackQuery({ from: '2026-12-11', to: '2026-12-10' }, 'UTC')).toThrow('invalid_date_range')
    expect(() => feedbackQuery({ take: 101 }, 'UTC')).toThrow('invalid_pagination')
    expect(() => feedbackQuery({ rating: '6' }, 'UTC')).toThrow('invalid_rating')
  })
})
