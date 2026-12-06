/**
 * P08 Plus cafe pilot seed: org + venue(plus) + tables + menu publish.
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api seed:pilot-cafe
 *
 * Env overrides: PILOT_SLUG, PILOT_OWNER_EMAIL, PILOT_OWNER_PASSWORD, …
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
  const slug = process.env.PILOT_SLUG ?? 'pilot-sahil'
  const ownerEmail = process.env.PILOT_OWNER_EMAIL ?? 'pilot@tellboss.local'
  const ownerPassword = process.env.PILOT_OWNER_PASSWORD ?? 'pilot-pass-12chars'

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
          hint: 'Venue already exists — skip recreate. Delete venue or change PILOT_SLUG.',
        },
        null,
        2,
      ),
    )
    await app.close()
    return
  }

  const seeded = await auth.founderBootstrap({
    orgName: process.env.PILOT_ORG_NAME ?? 'Pilot Org',
    venueName: process.env.PILOT_VENUE_NAME ?? 'Sahil Pilot Cafe',
    slug,
    vertical: 'cafe',
    plan: 'plus',
    ownerEmail,
    ownerPassword,
    ownerName: 'Pilot Owner',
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
  menuJson.venueName = process.env.PILOT_VENUE_NAME ?? 'Sahil Pilot Cafe'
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
          guestOrderExample: tables[0]
            ? `/m/${slug}?sp=${tables[0].id}`
            : null,
        },
        next: 'pnpm --filter @tellboss/api smoke:pilot-cafe',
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
