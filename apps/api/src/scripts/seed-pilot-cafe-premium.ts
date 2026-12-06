/**
 * P12 Premium cafe pilot seed: org + venue(premium/cafe) + tables + menu publish + deal.
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api seed:pilot-cafe-premium
 */
import 'reflect-metadata'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { AuthService } from '../identity/auth.service'
import { CatalogService } from '../catalog/catalog.service'
import { DealsService } from '../deals/deals.service'
import { PublishingService } from '../publishing/publishing.service'
import { ServicePointsService } from '../publishing/service-points.service'
import { PrismaService } from '../prisma/prisma.service'

async function main() {
  const slug = process.env.PILOT_PREMIUM_CAFE_SLUG ?? 'pilot-cafe-premium'
  const ownerEmail =
    process.env.PILOT_PREMIUM_CAFE_OWNER_EMAIL ?? 'cafe-premium@tellboss.local'
  const ownerPassword =
    process.env.PILOT_PREMIUM_CAFE_OWNER_PASSWORD ?? 'cafe-premium-12chars'

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  })
  const prisma = app.get(PrismaService)
  const auth = app.get(AuthService)
  const catalog = app.get(CatalogService)
  const publishing = app.get(PublishingService)
  const points = app.get(ServicePointsService)
  const deals = app.get(DealsService)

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
          hint: 'Venue already exists — change PILOT_PREMIUM_CAFE_SLUG or delete.',
        },
        null,
        2,
      ),
    )
    await app.close()
    return
  }

  const seeded = await auth.founderBootstrap({
    orgName: process.env.PILOT_PREMIUM_CAFE_ORG_NAME ?? 'Pilot Premium Cafe Org',
    venueName: process.env.PILOT_PREMIUM_CAFE_VENUE_NAME ?? 'Sahil Premium Cafe',
    slug,
    vertical: 'cafe',
    plan: 'premium',
    ownerEmail,
    ownerPassword,
    ownerName: 'Premium Cafe Pilot Owner',
  })

  const tables = []
  for (const label of ['T1', 'T2', 'T3', 'Bar']) {
    const kind = label === 'Bar' ? 'counter' : 'table'
    const sp = await points.create(seeded.venueId, seeded.organizationId, {
      kind,
      label,
    })
    tables.push({
      id: sp.id,
      label: sp.label,
      kind: sp.kind,
      qrPath: points.guestPath(slug, sp.id),
    })
  }

  const menuPath = join(__dirname, '../publishing/fixtures/sample-menu.json')
  const raw = readFileSync(menuPath, 'utf8')
  const menuJson = JSON.parse(raw) as { venueName?: string }
  menuJson.venueName =
    process.env.PILOT_PREMIUM_CAFE_VENUE_NAME ?? 'Sahil Premium Cafe'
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

  await deals.upsertStaff(seeded.venueId, seeded.organizationId, {
    title: 'Pilot fırsat: 2. kahve %50',
    body: 'Aynı masada geçerli',
    active: true,
  })

  const sampleTable = tables.find((t) => t.kind === 'table')

  console.log(
    JSON.stringify(
      {
        ok: true,
        reused: false,
        organizationId: seeded.organizationId,
        venueId: seeded.venueId,
        slug,
        vertical: 'cafe',
        plan: 'premium',
        ownerEmail,
        ownerPassword,
        publication: {
          revision: pub.revision,
          manifestPath: pub.manifestPath,
          snapshotPath: pub.snapshotPath,
        },
        servicePoints: tables,
        urls: {
          guestMenu: `/m/${slug}`,
          guestFeedback: `/m/${slug}/feedback`,
          operatorBoard: `/board/${seeded.venueId}`,
          operatorSoldOut: `/sold-out/${seeded.venueId}`,
          operatorDeal: `/deal/${seeded.venueId}`,
          operatorRequests: `/requests/${seeded.venueId}`,
          sampleTableQr: sampleTable ? `/m/${slug}?sp=${sampleTable.id}` : null,
        },
        next: 'pnpm --filter @tellboss/api smoke:pilot-cafe-premium',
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
