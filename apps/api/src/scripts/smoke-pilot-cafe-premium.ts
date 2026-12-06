/**
 * P12 smoke: sold_out + deal + call_waiter/bill_request (+ plus ordering) after seed.
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api smoke:pilot-cafe-premium
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { CatalogService } from '../catalog/catalog.service'
import { DealsService } from '../deals/deals.service'
import { OrdersService } from '../orders/orders.service'
import { PrismaService } from '../prisma/prisma.service'
import { RequestsService } from '../requests/requests.service'

async function main() {
  const slug = process.env.PILOT_PREMIUM_CAFE_SLUG ?? 'pilot-cafe-premium'
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const prisma = app.get(PrismaService)
  const catalog = app.get(CatalogService)
  const deals = app.get(DealsService)
  const orders = app.get(OrdersService)
  const requests = app.get(RequestsService)

  const venue = await prisma.venue.findUnique({
    where: { slug },
    include: { plan: true },
  })
  if (!venue) throw new Error(`venue_not_found:${slug} — run seed:pilot-cafe-premium`)
  if (venue.vertical !== 'cafe') throw new Error('pilot_requires_cafe_vertical')
  if (venue.plan?.plan !== 'premium') {
    throw new Error(`pilot_requires_premium_plan got=${venue.plan?.plan}`)
  }

  const table = await prisma.servicePoint.findFirst({
    where: { venueId: venue.id, kind: 'table', active: true },
    orderBy: { createdAt: 'asc' },
  })
  if (!table) throw new Error('no_table_service_point')

  // Deal live for guest
  const pubDeal = await deals.getPublic(slug)
  if (!pubDeal.deal) throw new Error('deal_not_live')

  // sold_out toggle first published item
  const listed = await catalog.listPublishedItems(venue.id, venue.organizationId)
  if (!listed.items.length) throw new Error('no_published_items')
  const target = listed.items[0]!
  const sold = await catalog.setItemAvailable(
    venue.id,
    venue.organizationId,
    target.id,
    false,
  )
  if (sold.item.available !== false) throw new Error('sold_out_failed')
  await catalog.setItemAvailable(venue.id, venue.organizationId, target.id, true)

  // call_waiter + bill_request
  const waiterKey = `prem-waiter-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const waiter = await requests.createPublic({
    slug,
    servicePointId: table.id,
    idempotencyKey: waiterKey,
    kind: 'call_waiter',
    body: '',
  })
  const billKey = `prem-bill-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const bill = await requests.createPublic({
    slug,
    servicePointId: table.id,
    idempotencyKey: billKey,
    kind: 'bill_request',
    body: '',
  })
  const queue = await requests.listQueue(venue.id, venue.organizationId)
  const waiterOnQueue = queue.items.some((r) => r.id === waiter.request.id)
  const billOnQueue = queue.items.some((r) => r.id === bill.request.id)
  if (!waiterOnQueue || !billOnQueue) throw new Error('table_calls_missing_from_queue')

  // Plus DNA: ordering still works on premium cafe
  const orderKey = `prem-ord-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const created = await orders.createPublic({
    slug,
    servicePointId: table.id,
    idempotencyKey: orderKey,
    note: 'P12 smoke — premium cafe order',
    items: [{ name: 'Filtre kahve', quantity: 1, unitPriceMinor: 9000 }],
  })
  const board = await orders.listBoard(venue.id, venue.organizationId)
  const onBoard = board.items.some((o) => o.id === created.order.id)
  if (!onBoard) throw new Error('order_missing_from_board')

  console.log(
    JSON.stringify(
      {
        ok: true,
        slug,
        venueId: venue.id,
        dealTitle: pubDeal.deal.title,
        soldOutItemId: target.id,
        waiterId: waiter.request.id,
        billId: bill.request.id,
        orderId: created.order.id,
        checklist: {
          seedPremiumCafe: true,
          dealLive: true,
          soldOutToggle: true,
          callWaiter: waiterOnQueue,
          billRequest: billOnQueue,
          orderingStillWorks: onBoard,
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
