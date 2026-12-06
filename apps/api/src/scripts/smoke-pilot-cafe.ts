/**
 * P08 smoke: order create → board → transition (requires prior seed:pilot-cafe).
 *
 *   DATABASE_URL=... PILOT_SLUG=pilot-sahil \
 *     pnpm --filter @tellboss/api smoke:pilot-cafe
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { PrismaService } from '../prisma/prisma.service'
import { OrdersService } from '../orders/orders.service'

async function main() {
  const slug = process.env.PILOT_SLUG ?? 'pilot-sahil'
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const prisma = app.get(PrismaService)
  const orders = app.get(OrdersService)

  const venue = await prisma.venue.findUnique({
    where: { slug },
    include: { plan: true },
  })
  if (!venue) throw new Error(`venue_not_found:${slug} — run seed:pilot-cafe first`)
  if (venue.plan?.plan !== 'plus' && venue.plan?.plan !== 'premium') {
    throw new Error(`pilot_requires_plus_plan got=${venue.plan?.plan}`)
  }

  const sp = await prisma.servicePoint.findFirst({
    where: { venueId: venue.id, active: true },
    orderBy: { createdAt: 'asc' },
  })
  if (!sp) throw new Error('no_service_point')

  const key = `smoke-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const created = await orders.createPublic({
    slug,
    servicePointId: sp.id,
    idempotencyKey: key,
    note: 'P08 smoke',
    items: [{ name: 'Smoke Tost', quantity: 1, unitPriceMinor: 12000 }],
  })

  const replay = await orders.createPublic({
    slug,
    servicePointId: sp.id,
    idempotencyKey: key,
    items: [{ name: 'Smoke Tost', quantity: 1, unitPriceMinor: 12000 }],
  })

  const board1 = await orders.listBoard(venue.id, venue.organizationId)
  const onBoard = board1.items.some((o) => o.id === created.order.id)
  if (!onBoard) throw new Error('order_missing_from_board')

  const prep = await orders.transition({
    venueId: venue.id,
    organizationId: venue.organizationId,
    orderId: created.order.id,
    to: 'PREPARING',
    expectedVersion: created.order.version,
  })

  console.log(
    JSON.stringify(
      {
        ok: true,
        slug,
        venueId: venue.id,
        orderId: created.order.id,
        replayed: replay.replayed,
        boardCount: board1.items.length,
        statusAfter: prep.status,
        versionAfter: prep.version,
        checklist: {
          seedVenuePlus: true,
          idempotentCreate: replay.replayed === true,
          boardVisible: onBoard,
          transitionOk: prep.status === 'PREPARING',
        },
      },
      null,
      2,
    ),
  )

  await app.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
