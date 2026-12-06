/**
 * Create + idempotent replay + optimistic transition — requires DATABASE_URL.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { OrdersService } from './orders.service'
import { ConflictException, ForbiddenException } from '@nestjs/common'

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
    orders = new OrdersService(prisma as never, entitlements)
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

    const second = await orders.createPublic({
      slug,
      servicePointId,
      idempotencyKey: key,
      items: [{ name: 'Tost', quantity: 1, unitPriceMinor: 12000 }],
    })
    expect(second.replayed).toBe(true)
    expect(second.order.id).toBe(first.order.id)

    const prep = await orders.transition({
      venueId,
      organizationId: orgId,
      orderId: first.order.id,
      to: 'PREPARING',
      expectedVersion: 1,
    })
    expect(prep.status).toBe('PREPARING')
    expect(prep.version).toBe(2)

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
})
