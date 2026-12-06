import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { VENUE_EVENTS } from '@tellboss/domain'
import { AuthService } from '../identity/auth.service'
import { EventsService } from './events.service'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('venue events e2e (pg)', () => {
  const prisma = new PrismaClient()
  const events = new EventsService(prisma as never)
  let orgId = ''
  let venueId = ''
  let slug = ''
  let tableId = ''

  beforeAll(async () => {
    await prisma.$connect()
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    slug = `evt-${ts}`
    const seeded = await auth.founderBootstrap({
      orgName: 'Events Org',
      venueName: 'Events Cafe',
      slug,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `evt-${ts}@example.com`,
      ownerPassword: 'password-evt-12x',
    })
    orgId = seeded.organizationId
    venueId = seeded.venueId
    const table = await prisma.servicePoint.create({
      data: { venueId, kind: 'table', label: 'T1' },
    })
    tableId = table.id
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('records visit.opened and lists for staff', async () => {
    const visit = await events.recordVisit(slug, tableId)
    expect(visit.ok).toBe(true)
    expect(visit.type).toBe(VENUE_EVENTS.VISIT_OPENED)

    const listed = await events.listForVenue(venueId, orgId, 10)
    expect(listed.items[0]?.type).toBe('visit.opened')
    expect(listed.items[0]?.servicePointId).toBe(tableId)
  })
})
