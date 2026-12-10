import { BadRequestException } from '@nestjs/common'

export type FeedbackFilters = { take?: number; skip?: number; rating?: string; from?: string; to?: string }

function calendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException('invalid_date')
  const d = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) throw new BadRequestException('invalid_date')
  return d
}

/** Translate a venue-local calendar midnight into UTC without new dependencies. */
function localMidnight(date: Date, timezone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  })
  const target = date.getTime()
  let instant = target
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map(p => [p.type, p.value]))
    const wall = Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!, +parts.hour!, +parts.minute!, +parts.second!)
    const correction = target - wall
    if (!correction) break
    instant += correction
  }
  return new Date(instant)
}

export function feedbackQuery(filters: FeedbackFilters, timezone: string) {
  const { from, to, rating } = filters
  const take = filters.take ?? 50
  const skip = filters.skip ?? 0
  if (!Number.isSafeInteger(take) || take < 1 || take > 100 || !Number.isSafeInteger(skip) || skip < 0) {
    throw new BadRequestException('invalid_pagination')
  }
  if (rating && rating !== 'unrated' && !/^[1-5]$/.test(rating)) throw new BadRequestException('invalid_rating')
  const start = from ? calendarDate(from) : undefined
  const end = to ? calendarDate(to) : undefined
  if (start && end && start > end) throw new BadRequestException('invalid_date_range')
  if (end) end.setUTCDate(end.getUTCDate() + 1)
  return {
    take, skip,
    where: {
      ...(rating ? { rating: rating === 'unrated' ? null : Number(rating) } : {}),
      ...(start || end ? { createdAt: { ...(start ? { gte: localMidnight(start, timezone) } : {}), ...(end ? { lt: localMidnight(end, timezone) } : {}) } } : {}),
    },
  }
}
