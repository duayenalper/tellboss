/**
 * P10 smoke: room request create → queue → transition (after seed:pilot-hotel).
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api smoke:pilot-hotel
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { PrismaService } from '../prisma/prisma.service'
import { RequestsService } from '../requests/requests.service'

async function main() {
  const slug = process.env.PILOT_HOTEL_SLUG ?? 'pilot-otel'
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const prisma = app.get(PrismaService)
  const requests = app.get(RequestsService)

  const venue = await prisma.venue.findUnique({
    where: { slug },
    include: { plan: true },
  })
  if (!venue) throw new Error(`venue_not_found:${slug} — run seed:pilot-hotel`)
  if (venue.vertical !== 'hotel') throw new Error('pilot_requires_hotel_vertical')
  if (venue.plan?.plan !== 'plus' && venue.plan?.plan !== 'premium') {
    throw new Error(`pilot_requires_plus_plan got=${venue.plan?.plan}`)
  }

  const room = await prisma.servicePoint.findFirst({
    where: { venueId: venue.id, kind: 'room', active: true },
    orderBy: { createdAt: 'asc' },
  })
  if (!room) throw new Error('no_room_service_point')

  const key = `hotel-smoke-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
  const created = await requests.createPublic({
    slug,
    servicePointId: room.id,
    idempotencyKey: key,
    body: 'P10 smoke — extra pillows',
    kind: 'housekeeping',
    department: 'HK',
  })

  const replay = await requests.createPublic({
    slug,
    servicePointId: room.id,
    idempotencyKey: key,
    body: 'P10 smoke — extra pillows',
    kind: 'housekeeping',
  })

  const queue = await requests.listQueue(venue.id, venue.organizationId)
  const onQueue = queue.items.some((r) => r.id === created.request.id)
  if (!onQueue) throw new Error('request_missing_from_queue')

  const next = await requests.transition({
    venueId: venue.id,
    organizationId: venue.organizationId,
    requestId: created.request.id,
    to: 'IN_PROGRESS',
    expectedVersion: created.request.version,
  })

  console.log(
    JSON.stringify(
      {
        ok: true,
        slug,
        venueId: venue.id,
        requestId: created.request.id,
        replayed: replay.replayed,
        queueCount: queue.items.length,
        statusAfter: next.status,
        versionAfter: next.version,
        checklist: {
          seedHotelPlus: true,
          idempotentCreate: replay.replayed === true,
          queueVisible: onQueue,
          transitionOk: next.status === 'IN_PROGRESS',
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
