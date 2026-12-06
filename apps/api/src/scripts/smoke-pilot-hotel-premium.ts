/**
 * P11 smoke: room_service order create → board → transition (after seed:pilot-hotel-premium).
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api smoke:pilot-hotel-premium
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { PrismaService } from '../prisma/prisma.service'
import { OrdersService } from '../orders/orders.service'
import { RequestsService } from '../requests/requests.service'

async function main() {
  const slug = process.env.PILOT_PREMIUM_HOTEL_SLUG ?? 'pilot-otel-premium'
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const prisma = app.get(PrismaService)
  const orders = app.get(OrdersService)
  const requests = app.get(RequestsService)

  const venue = await prisma.venue.findUnique({
    where: { slug },
    include: { plan: true },
  })
  if (!venue) throw new Error(`venue_not_found:${slug} — run seed:pilot-hotel-premium`)
  if (venue.vertical !== 'hotel') throw new Error('pilot_requires_hotel_vertical')
  if (venue.plan?.plan !== 'premium') {
    throw new Error(`pilot_requires_premium_plan got=${venue.plan?.plan}`)
  }

  const room = await prisma.servicePoint.findFirst({
    where: { venueId: venue.id, kind: 'room', active: true },
    orderBy: { createdAt: 'asc' },
  })
  if (!room) throw new Error('no_room_service_point')

  const lobby = await prisma.servicePoint.findFirst({
    where: { venueId: venue.id, kind: 'counter', active: true },
  })

  // Lobby/counter must not accept room_service-only orders
  if (lobby) {
    let lobbyDenied = false
    try {
      await orders.createPublic({
        slug,
        servicePointId: lobby.id,
        idempotencyKey: `prem-lobby-deny-${Date.now()}-abcdef`,
        items: [{ name: 'Su', quantity: 1, unitPriceMinor: 1000 }],
      })
    } catch {
      lobbyDenied = true
    }
    if (!lobbyDenied) throw new Error('lobby_order_should_be_denied')
  }

  const key = `prem-room-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const created = await orders.createPublic({
    slug,
    servicePointId: room.id,
    idempotencyKey: key,
    note: 'P11 smoke — room service',
    items: [{ name: 'Club sandwich', quantity: 1, unitPriceMinor: 28000 }],
  })

  const replay = await orders.createPublic({
    slug,
    servicePointId: room.id,
    idempotencyKey: key,
    items: [{ name: 'Club sandwich', quantity: 1, unitPriceMinor: 28000 }],
  })

  const board = await orders.listBoard(venue.id, venue.organizationId)
  const onBoard = board.items.some((o) => o.id === created.order.id)
  if (!onBoard) throw new Error('order_missing_from_board')

  const next = await orders.transition({
    venueId: venue.id,
    organizationId: venue.organizationId,
    orderId: created.order.id,
    to: 'PREPARING',
    expectedVersion: created.order.version,
  })

  // Plus hotel DNA still works on premium: room request
  const reqKey = `prem-req-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const req = await requests.createPublic({
    slug,
    servicePointId: room.id,
    idempotencyKey: reqKey,
    body: 'P11 smoke — towels',
    kind: 'housekeeping',
    department: 'HK',
  })
  const queue = await requests.listQueue(venue.id, venue.organizationId)
  const reqOnQueue = queue.items.some((r) => r.id === req.request.id)
  if (!reqOnQueue) throw new Error('request_missing_from_queue')

  console.log(
    JSON.stringify(
      {
        ok: true,
        slug,
        venueId: venue.id,
        orderId: created.order.id,
        requestId: req.request.id,
        replayed: replay.replayed,
        boardCount: board.items.length,
        statusAfter: next.status,
        checklist: {
          seedPremiumHotel: true,
          lobbyDenied: true,
          idempotentRoomService: replay.replayed === true,
          boardVisible: onBoard,
          transitionOk: next.status === 'PREPARING',
          roomRequestStillWorks: reqOnQueue,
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
