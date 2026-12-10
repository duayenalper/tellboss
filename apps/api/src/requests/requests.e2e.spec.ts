import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { RequestsService } from './requests.service'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('hotel requests e2e (pg)', () => {
  const prisma = new PrismaClient()
  const entitlements = new EntitlementsService()
  let requests!: RequestsService
  let orgId = ''
  let venueId = ''
  let slug = ''
  let roomId = ''
  let cafeSlug = ''
  let cafeSp = ''

  beforeAll(async () => {
    await prisma.$connect()
    requests = new RequestsService(
      prisma as never,
      entitlements,
      new EventsService(prisma as never),
    )
    const auth = new AuthService(prisma as never)
    const ts = Date.now()

    const hotel = await auth.founderBootstrap({
      orgName: 'Hotel Org',
      venueName: 'Pilot Hotel',
      slug: `htl-${ts}`,
      vertical: 'hotel',
      plan: 'plus',
      ownerEmail: `htl-${ts}@example.com`,
      ownerPassword: 'password-htll-12',
    })
    orgId = hotel.organizationId
    venueId = hotel.venueId
    slug = `htl-${ts}`
    const room = await prisma.servicePoint.create({
      data: { venueId, kind: 'room', label: '1204' },
    })
    roomId = room.id

    const cafe = await auth.founderBootstrap({
      orgName: 'Cafe Org',
      venueName: 'Cafe NoReq',
      slug: `caf-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `caf-${ts}@example.com`,
      ownerPassword: 'password-caff-12',
    })
    cafeSlug = `caf-${ts}`
    const sp = await prisma.servicePoint.create({
      data: { venueId: cafe.venueId, kind: 'table', label: 'T1' },
    })
    cafeSp = sp.id
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('creates idempotent room request and transitions', async () => {
    const key = `req-${Date.now()}-abcdef`
    const first = await requests.createPublic({
      slug,
      servicePointId: roomId,
      idempotencyKey: key,
      body: 'Extra towels please',
      kind: 'housekeeping',
    })
    expect(first.replayed).toBe(false)
    expect(first.request.status).toBe('OPEN')
    expect(first.request.department).toBe('HK')
    expect(
      await prisma.venueEvent.count({
        where: { venueId, aggregateId: first.request.id, type: 'request.created' },
      }),
    ).toBe(1)

    const replay = await requests.createPublic({
      slug,
      servicePointId: roomId,
      idempotencyKey: key,
      body: 'Extra towels please',
      kind: 'housekeeping',
    })
    expect(replay.replayed).toBe(true)
    expect(replay.request.id).toBe(first.request.id)
    expect(
      await prisma.venueEvent.count({
        where: { venueId, aggregateId: first.request.id, type: 'request.created' },
      }),
    ).toBe(1)

    const queue = await requests.listQueue(venueId, orgId)
    expect(queue.items.some((r) => r.id === first.request.id)).toBe(true)

    const next = await requests.transition({
      venueId,
      organizationId: orgId,
      requestId: first.request.id,
      to: 'IN_PROGRESS',
      expectedVersion: 1,
    })
    expect(next.status).toBe('IN_PROGRESS')
    expect(next.version).toBe(2)
    expect(
      await prisma.venueEvent.count({
        where: {
          venueId,
          aggregateId: first.request.id,
          type: 'request.status_changed',
        },
      }),
    ).toBe(1)
  })

  it('routes guest request kinds and returns only authorized department queues', async () => {
    const expected = [
      ['housekeeping', 'HK'], ['amenity', 'HK'], ['maintenance', 'TECH'],
      ['frontdesk', 'FRONTDESK'], ['other', 'FRONTDESK'],
    ] as const
    const created = []
    for (const [kind, department] of expected) {
      const result = await requests.createPublic({ slug, servicePointId: roomId,
        idempotencyKey: `route-${kind}-${Date.now()}`, body: 'Room service request', kind })
      expect(result.request.department).toBe(department)
      created.push(result.request)
    }
    const hk = await requests.listQueue(venueId, orgId, { roles: ['housekeeping'], includeResolved: true })
    expect(hk.departments).toEqual(['HK'])
    expect(hk.items.every(row => row.department === 'HK')).toBe(true)
    const technical = await requests.listQueue(venueId, orgId, { roles: ['agent'], department: 'TECH' })
    expect(technical.departments).toEqual(['TECH'])
    expect(technical.items.map(row => row.id)).toContain(created[2]!.id)
    const reception = await requests.listQueue(venueId, orgId, { roles: ['frontdesk'] })
    expect(reception.items.every(row => row.department === 'FRONTDESK')).toBe(true)
    const legacy = await prisma.venueRequest.update({ where: { id: created[1]!.id }, data: { department: null } })
    const normalized = await requests.listQueue(venueId, orgId, { roles: ['housekeeping'] })
    expect(normalized.items.find(row => row.id === legacy.id)?.department).toBe('HK')
    await expect(requests.listQueue(venueId, orgId, { roles: ['housekeeping'], department: 'TECH' })).rejects.toBeInstanceOf(ForbiddenException)
    await expect(requests.transition({ venueId, organizationId: orgId, requestId: created[2]!.id,
      to: 'IN_PROGRESS', expectedVersion: created[2]!.version, roles: ['housekeeping'] })).rejects.toBeInstanceOf(ForbiddenException)

    const own = created[0]!
    const progress = await requests.transition({ venueId, organizationId: orgId, requestId: own.id,
      to: 'IN_PROGRESS', expectedVersion: own.version, roles: ['housekeeping'] })
    await requests.transition({ venueId, organizationId: orgId, requestId: own.id,
      to: 'RESOLVED', expectedVersion: progress.version, roles: ['housekeeping'] })
    const history = await requests.listQueue(venueId, orgId, { roles: ['housekeeping'], includeResolved: true })
    expect(history.items.find(row => row.id === own.id)?.status).toBe('RESOLVED')
    expect(history.counts.RESOLVED).toBeGreaterThan(0)
  })

  it('denies room_requests on plus cafe', async () => {
    await expect(
      requests.createPublic({
        slug: cafeSlug,
        servicePointId: cafeSp,
        idempotencyKey: `cafe-req-${Date.now()}-xx`,
        body: 'Should fail',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException)
  })

  it('allows call_waiter / bill_request on premium cafe table', async () => {
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    const prem = await auth.founderBootstrap({
      orgName: 'Prem Call Org',
      venueName: 'Prem Call Cafe',
      slug: `pcall-${ts}`,
      vertical: 'cafe',
      plan: 'premium',
      ownerEmail: `pcall-${ts}@example.com`,
      ownerPassword: 'password-call-12',
    })
    const table = await prisma.servicePoint.create({
      data: { venueId: prem.venueId, kind: 'table', label: 'M3' },
    })

    const call = await requests.createPublic({
      slug: `pcall-${ts}`,
      servicePointId: table.id,
      idempotencyKey: `waiter-${ts}-abcdef`,
      kind: 'call_waiter',
      body: '',
    })
    expect(call.replayed).toBe(false)
    expect(call.request.kind).toBe('call_waiter')
    expect(call.request.department).toBe('SERVICE')

    const bill = await requests.createPublic({
      slug: `pcall-${ts}`,
      servicePointId: table.id,
      idempotencyKey: `bill-${ts}-abcdef`,
      kind: 'bill_request',
      body: '',
    })
    expect(bill.request.kind).toBe('bill_request')
    expect(bill.request.department).toBe('SERVICE')

    const queue = await requests.listQueue(prem.venueId, prem.organizationId)
    expect(queue.items.some((r) => r.id === call.request.id)).toBe(true)
  })
})

