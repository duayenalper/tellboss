import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { ConsoleMailTransport } from './mail'
import { FeedbackNotifyService } from './notify.service'
import { FeedbackService } from './feedback.service'

const hasDb = Boolean(process.env.DATABASE_URL)
describe.skipIf(!hasDb)('feedback dashboard (pg)', () => {
  const prisma = new PrismaClient()
  const feedback = new FeedbackService(prisma as never, new EntitlementsService(), new FeedbackNotifyService(prisma as never, new ConsoleMailTransport()), new EventsService(prisma as never))
  let venueId = '', organizationId = '', tableId = ''
  beforeAll(async () => {
    await prisma.$connect()
    const ts = Date.now()
    const seeded = await new AuthService(prisma as never).founderBootstrap({ orgName: 'Feedback Org', venueName: 'Feedback Cafe', slug: `fb-${ts}`, vertical: 'cafe', plan: 'standart', ownerEmail: `fb-${ts}@example.invalid`, ownerPassword: 'local-feedback-12' })
    venueId = seeded.venueId; organizationId = seeded.organizationId
    tableId = (await prisma.servicePoint.create({ data: { venueId, kind: 'table', label: 'T1' } })).id
    await prisma.feedbackMessage.createMany({ data: [
      { venueId, body: 'Before range', rating: 1, createdAt: new Date('2026-12-09T20:59:59Z') },
      { venueId, body: 'First included', rating: 2, servicePointId: tableId, contactEmail: 'sample@example.invalid', status: 'notified', createdAt: new Date('2026-12-09T21:00:00Z') },
      { venueId, body: 'Last included', rating: 4, createdAt: new Date('2026-12-10T20:59:59Z') },
      { venueId, body: 'Next day', rating: null, createdAt: new Date('2026-12-10T21:00:00Z') },
    ] })
  })
  afterAll(async () => { await prisma.$disconnect() })
  it('aggregates all filtered feedback, excludes unrated from average, resolves table label and paginates', async () => {
    const all = await feedback.listForVenue(venueId, organizationId, { take: 1 })
    expect(all.summary).toEqual({ total: 4, rated: 3, averageRating: 7/3 })
    expect(all.items).toHaveLength(1)
    const page = await feedback.listForVenue(venueId, organizationId, { take: 1, skip: 1 })
    expect(page.items[0]?.body).toBe('Last included')
    const rated = await feedback.listForVenue(venueId, organizationId, { rating: '2' })
    expect(rated.summary).toEqual({ total: 1, rated: 1, averageRating: 2 })
    expect(rated.items[0]?.servicePoint?.label).toBe('T1')
    expect(rated.items[0]?.contactEmail).toBe('sample@example.invalid')
    expect(rated.items[0]?.status).toBe('notified')
    const unrated = await feedback.listForVenue(venueId, organizationId, { rating: 'unrated' })
    expect(unrated.summary).toEqual({ total: 1, rated: 0, averageRating: null })
  })
  it('uses inclusive venue-local calendar days', async () => {
    const day = await feedback.listForVenue(venueId, organizationId, { from: '2026-12-10', to: '2026-12-10' })
    expect(day.items.map(row => row.body)).toEqual(['Last included', 'First included'])
    expect(day.summary).toEqual({ total: 2, rated: 2, averageRating: 3 })
  })
  it('limits feedback management to authorized venue management memberships', async () => {
    await expect(feedback.resolveStaffAccess(venueId, [{ venueId, organizationId, role: 'owner' }])).resolves.toBe(organizationId)
    await expect(feedback.resolveStaffAccess(venueId, [{ venueId, organizationId, role: 'housekeeping' }])).rejects.toBeInstanceOf(ForbiddenException)
  })
})
