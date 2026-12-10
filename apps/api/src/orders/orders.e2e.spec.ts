/**
 * Create + idempotent replay + optimistic transition — requires DATABASE_URL.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { ConsoleMailTransport } from '../feedback/mail'
import { LoyaltyService } from '../loyalty/loyalty.service'
import { OrdersService } from './orders.service'
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('orders e2e (pg)', () => {
  const prisma = new PrismaClient()
  const entitlements = new EntitlementsService()
  let orders!: OrdersService
  let orgId = ''
  let venueId = ''
  let slug = ''
  let servicePointId = ''
  let standartVenueId = ''
  let standartOrgId = ''
  let standartSlug = ''
  let standartSp = ''

  beforeAll(async () => {
    await prisma.$connect()
    const events = new EventsService(prisma as never)
    const loyalty = new LoyaltyService(
      prisma as never,
      entitlements,
      new ConsoleMailTransport(),
    )
    orders = new OrdersService(prisma as never, entitlements, events, loyalty)
    const auth = new AuthService(prisma as never)
    const ts = Date.now()

    const plus = await auth.founderBootstrap({
      orgName: 'Order Org',
      venueName: 'Order Cafe',
      slug: `ord-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `ord-${ts}@example.com`,
      ownerPassword: 'password-ordd-12',
    })
    orgId = plus.organizationId
    venueId = plus.venueId
    slug = `ord-${ts}`
    const sp = await prisma.servicePoint.create({
      data: { venueId, kind: 'table', label: 'T1' },
    })
    servicePointId = sp.id
    await prisma.menuVersion.create({
      data: {
        venueId, status: 'published', venueName: 'Order Cafe', sourceJson: {},
        items: { create: [
          { category: 'Yiyecek', name: 'Tost', priceMinor: 12000 },
          { category: 'İçecek', name: 'Kahve', priceMinor: 8000, available: false },
        ] },
      },
    })

    const std = await auth.founderBootstrap({
      orgName: 'Std Org',
      venueName: 'Std Cafe',
      slug: `std-${ts}`,
      vertical: 'cafe',
      plan: 'standart',
      ownerEmail: `std-${ts}@example.com`,
      ownerPassword: 'password-stdd-12',
    })
    standartOrgId = std.organizationId
    standartVenueId = std.venueId
    standartSlug = `std-${ts}`
    const sp2 = await prisma.servicePoint.create({
      data: { venueId: standartVenueId, kind: 'table', label: 'T1' },
    })
    standartSp = sp2.id
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('creates once, replays idempotently, transitions with version', async () => {
    const key = `idem-${Date.now()}-abcdef`
    const first = await orders.createPublic({
      slug,
      servicePointId,
      idempotencyKey: key,
      items: [{ name: 'Tost', quantity: 1, unitPriceMinor: 12000 }],
    })
    expect(first.replayed).toBe(false)
    expect(first.order.status).toBe('RECEIVED')
    expect(first.order.version).toBe(1)
    expect(first.order.publicOrderCode).toMatch(/^TB-\d{4,}$/)
    expect(first.order.servicePoint.label).toBe('T1')
    const createdEvents = await prisma.venueEvent.findMany({
      where: { venueId, aggregateId: first.order.id, type: 'order.created' },
    })
    expect(createdEvents).toHaveLength(1)

    const second = await orders.createPublic({
      slug,
      servicePointId,
      idempotencyKey: key,
      items: [{ name: 'Tost', quantity: 1, unitPriceMinor: 12000 }],
    })
    expect(second.replayed).toBe(true)
    expect(second.order.id).toBe(first.order.id)
    expect(second.order.publicOrderCode).toBe(first.order.publicOrderCode)
    expect(
      await prisma.venueEvent.count({
        where: { venueId, aggregateId: first.order.id, type: 'order.created' },
      }),
    ).toBe(1)

    const prep = await orders.transition({
      venueId,
      organizationId: orgId,
      orderId: first.order.id,
      to: 'PREPARING',
      expectedVersion: 1,
    })
    expect(prep.status).toBe('PREPARING')
    expect(prep.version).toBe(2)
    expect(prep.publicOrderCode).toBe(first.order.publicOrderCode)
    expect(
      await prisma.venueEvent.count({
        where: { venueId, aggregateId: first.order.id, type: 'order.status_changed' },
      }),
    ).toBe(1)

    await expect(
      orders.transition({
        venueId,
        organizationId: orgId,
        orderId: first.order.id,
        to: 'READY',
        expectedVersion: 1,
      }),
    ).rejects.toBeInstanceOf(ConflictException)
  })

  it('requires a currently available published catalog item and matching price', async () => {
    const base = { slug, servicePointId, idempotencyKey: 'catalog-validation-test' }
    await expect(orders.createPublic({ ...base, items: [{ name: 'Tost', quantity: 1, unitPriceMinor: 12000 }] })).resolves.toMatchObject({ replayed: false })
    await expect(orders.createPublic({ ...base, idempotencyKey: 'catalog-unavailable-test', items: [{ name: 'Kahve', quantity: 1, unitPriceMinor: 8000 }] })).rejects.toThrow('catalog_item_unavailable')
  })

  it('assigns unique immutable codes to simultaneous distinct orders and one code to retries', async () => {
    const input = { slug, servicePointId, items: [{ name: 'Tost', quantity: 1, unitPriceMinor: 12000 }] }
    const key = `code-race-${Date.now()}`
    const [first, replay, different] = await Promise.all([
      orders.createPublic({ ...input, idempotencyKey: key }),
      orders.createPublic({ ...input, idempotencyKey: key }),
      orders.createPublic({ ...input, idempotencyKey: `${key}-different` }),
    ])
    expect(first.order.id).toBe(replay.order.id)
    expect(first.order.publicOrderCode).toBe(replay.order.publicOrderCode)
    expect(different.order.publicOrderCode).not.toBe(first.order.publicOrderCode)
    const board = await orders.listBoard(venueId, orgId)
    expect(board.items.find(row => row.id === first.order.id)?.publicOrderCode).toBe(first.order.publicOrderCode)
    expect(board.items.find(row => row.id === different.order.id)?.publicOrderCode).toBe(different.order.publicOrderCode)
  })

  it('denies ordering on standart plan', async () => {
    await expect(
      orders.createPublic({
        slug: standartSlug,
        servicePointId: standartSp,
        idempotencyKey: `std-key-${Date.now()}-xx`,
        items: [{ name: 'Su', quantity: 1, unitPriceMinor: 1000 }],
      }),
    ).rejects.toBeInstanceOf(ForbiddenException)
  })

  it('allows room_service order on premium hotel room SP and staff board', async () => {
    const ts = Date.now()
    const auth = new AuthService(prisma as never)
    const prem = await auth.founderBootstrap({
      orgName: 'Prem Hotel Org',
      venueName: 'Prem Hotel',
      slug: `ph-${ts}`,
      vertical: 'hotel',
      plan: 'premium',
      ownerEmail: `ph-${ts}@example.com`,
      ownerPassword: 'password-prem-12',
    })
    const room = await prisma.servicePoint.create({
      data: { venueId: prem.venueId, kind: 'room', label: '1201' },
    })
    await prisma.menuVersion.create({
      data: {
        venueId: prem.venueId, status: 'published', venueName: 'Prem Hotel', sourceJson: {},
        items: { create: [{ category: 'İçecek', name: 'Çay', priceMinor: 5000 }] },
      },
    })
    const lobby = await prisma.servicePoint.create({
      data: { venueId: prem.venueId, kind: 'counter', label: 'Lobby' },
    })

    await expect(
      orders.createPublic({
        slug: `ph-${ts}`,
        servicePointId: lobby.id,
        idempotencyKey: `ph-lobby-${ts}-abcdef`,
        items: [{ name: 'Çay', quantity: 1, unitPriceMinor: 5000 }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException)

    const created = await orders.createPublic({
      slug: `ph-${ts}`,
      servicePointId: room.id,
      idempotencyKey: `ph-room-${ts}-abcdef`,
      items: [{ name: 'Çay', quantity: 1, unitPriceMinor: 5000 }],
    })
    expect(created.replayed).toBe(false)
    expect(created.order.status).toBe('RECEIVED')
    expect(created.order.publicOrderCode).toMatch(/^TB-\d{4,}$/)
    expect(created.order.servicePoint.label).toBe('1201')

    const board = await orders.listBoard(prem.venueId, prem.organizationId)
    expect(board.items.some((o) => o.id === created.order.id)).toBe(true)
  })
})
