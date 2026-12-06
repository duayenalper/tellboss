/**
 * P10 Plus hotel pilot seed: org + venue(plus/hotel) + rooms + menu publish.
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api seed:pilot-hotel
 */
import 'reflect-metadata'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { AuthService } from '../identity/auth.service'
import { CatalogService } from '../catalog/catalog.service'
import { PublishingService } from '../publishing/publishing.service'
import { ServicePointsService } from '../publishing/service-points.service'
import { PrismaService } from '../prisma/prisma.service'

async function main() {
  const slug = process.env.PILOT_HOTEL_SLUG ?? 'pilot-otel'
  const ownerEmail = process.env.PILOT_HOTEL_OWNER_EMAIL ?? 'hotel-pilot@tellboss.local'
  const ownerPassword =
    process.env.PILOT_HOTEL_OWNER_PASSWORD ?? 'hotel-pilot-12chars'

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  })
  const prisma = app.get(PrismaService)
  const auth = app.get(AuthService)
  const catalog = app.get(CatalogService)
  const publishing = app.get(PublishingService)
  const points = app.get(ServicePointsService)

  const existing = await prisma.venue.findUnique({ where: { slug } })
  if (existing) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          reused: true,
          organizationId: existing.organizationId,
          venueId: existing.id,
          slug: existing.slug,
          hint: 'Venue already exists — change PILOT_HOTEL_SLUG or delete.',
        },
        null,
        2,
      ),
    )
    await app.close()
    return
  }

  const seeded = await auth.founderBootstrap({
    orgName: process.env.PILOT_HOTEL_ORG_NAME ?? 'Pilot Hotel Org',
    venueName: process.env.PILOT_HOTEL_VENUE_NAME ?? 'Sahil Pilot Otel',
    slug,
    vertical: 'hotel',
    plan: 'plus',
    ownerEmail,
    ownerPassword,
    ownerName: 'Hotel Pilot Owner',
  })

  const rooms = []
  for (const label of ['1201', '1202', '1203', 'Resepsiyon']) {
    const kind = label === 'Resepsiyon' ? 'counter' : 'room'
    const sp = await points.create(seeded.venueId, seeded.organizationId, {
      kind,
      label,
    })
    rooms.push({
      id: sp.id,
      label: sp.label,
      kind: sp.kind,
      qrPath: points.guestPath(slug, sp.id),
    })
  }

  const menuPath = join(__dirname, '../publishing/fixtures/sample-menu.json')
  const raw = readFileSync(menuPath, 'utf8')
  const menuJson = JSON.parse(raw) as { venueName?: string }
  menuJson.venueName = process.env.PILOT_HOTEL_VENUE_NAME ?? 'Sahil Pilot Otel'
  const draft = await catalog.importDraftFromObject(
    seeded.venueId,
    seeded.organizationId,
    menuJson,
  )
  const pub = await publishing.publishVenueMenu(
    seeded.venueId,
    seeded.organizationId,
    draft.id,
  )

  console.log(
    JSON.stringify(
      {
        ok: true,
        reused: false,
        organizationId: seeded.organizationId,
        venueId: seeded.venueId,
        slug,
        vertical: 'hotel',
        plan: 'plus',
        ownerEmail,
        ownerPassword,
        publication: {
          revision: pub.revision,
          manifestPath: pub.manifestPath,
          snapshotPath: pub.snapshotPath,
        },
        servicePoints: rooms,
        urls: {
          guestMenu: `/m/${slug}`,
          guestFeedback: `/m/${slug}/feedback`,
          operatorRequests: `/requests/${seeded.venueId}`,
          operatorHome: '/home',
          sampleRoomQr: rooms[0] ? `/m/${slug}?sp=${rooms[0].id}` : null,
        },
        next: 'pnpm --filter @tellboss/api smoke:pilot-hotel',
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
