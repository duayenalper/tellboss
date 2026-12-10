/**
 * Seed → import → publish → rollback → service point
 * Runs only when DATABASE_URL is set (CI Postgres / local compose).
 */
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { readFileSync } from 'node:fs'
import { AuthService } from '../identity/auth.service'
import { CatalogService } from '../catalog/catalog.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PublishingService } from './publishing.service'
import { ServicePointsService } from './service-points.service'
import { LocalSnapshotStore } from './snapshot-store'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('publish flow e2e (pg)', () => {
  const prisma = new PrismaClient()
  let root = ''
  let orgId = ''
  let venueId = ''
  let slug = ''
  let publishing!: PublishingService
  let catalog!: CatalogService
  let points!: ServicePointsService

  beforeAll(async () => {
    await prisma.$connect()
    root = await mkdtemp(join(tmpdir(), 'tb-pub-'))
    const store = new LocalSnapshotStore(root)
    publishing = new PublishingService(prisma as never, store)
    catalog = new CatalogService(
      prisma as never,
      new EntitlementsService(),
      publishing,
    )
    points = new ServicePointsService(prisma as never)
    const auth = new AuthService(prisma as never)

    slug = `pub-${Date.now()}`
    const seeded = await auth.founderBootstrap({
      orgName: 'Publish Org',
      venueName: 'Publish Cafe',
      slug,
      vertical: 'cafe',
      plan: 'standart',
      ownerEmail: `pub-${Date.now()}@example.com`,
      ownerPassword: 'password-pubb-12',
    })
    orgId = seeded.organizationId
    venueId = seeded.venueId
  })

  afterAll(async () => {
    if (root) await rm(root, { recursive: true, force: true })
    await prisma.$disconnect()
  })

  it('imports draft, publishes immutable snapshot, rolls back, creates QR point', async () => {
    const raw = readFileSync(
      join(__dirname, 'fixtures/sample-menu.json'),
      'utf8',
    )
    const draft1 = await catalog.importDraftFromJson(venueId, orgId, raw)
    expect(draft1.revision).toBe(1)
    expect(draft1.items.length).toBeGreaterThan(0)

    const pub1 = await publishing.publishVenueMenu(venueId, orgId, draft1.id)
    expect(pub1.revision).toBe(1)
    expect(pub1.snapshotPath).toBe(`/snapshots/${slug}/r1/menu.json`)

    const menu1 = await readFile(join(root, slug, 'r1', 'menu.json'), 'utf8')
    expect(menu1).toContain('tellboss-menu/v1')
    expect(menu1).toContain('Serpme')

    const draft2Raw = JSON.parse(raw) as {
      schema: 'tellboss-menu/v1'
      exportedAt: string
      venueName: string
      currency: 'TRY'
      source: { fileName: string; method: 'manual' }
      categories: Array<{
        name: string
        sections: Array<{
          name: string | null
          items: Array<{
            name: string
            price: number | null
            description: string
            available: boolean
          }>
        }>
      }>
    }
    draft2Raw.exportedAt = new Date().toISOString()
    draft2Raw.source = { fileName: 'v2.json', method: 'manual' }
    draft2Raw.categories[0]!.sections[0]!.items.push({
      name: 'Omlet',
      price: 140,
      description: '',
      available: true,
    })
    const draft2 = await catalog.importDraftFromObject(venueId, orgId, draft2Raw)
    expect(draft2.revision).toBe(2)

    const pub2 = await publishing.publishVenueMenu(venueId, orgId, draft2.id)
    expect(pub2.revision).toBe(2)
    const manifestMid = JSON.parse(
      await readFile(join(root, slug, 'manifest.json'), 'utf8'),
    ) as { currentRevision: number }
    expect(manifestMid.currentRevision).toBe(2)

    const rolled = await publishing.rollback(venueId, orgId, 1)
    expect(rolled.revision).toBe(1)
    const manifest = JSON.parse(
      await readFile(join(root, slug, 'manifest.json'), 'utf8'),
    ) as { currentRevision: number; menuPath: string }
    expect(manifest.currentRevision).toBe(1)
    expect(manifest.menuPath).toBe(`/snapshots/${slug}/r1/menu.json`)
    // r2 immutable file still exists
    const still = await readFile(join(root, slug, 'r2', 'menu.json'), 'utf8')
    expect(still).toContain('Omlet')

    const sp = await points.create(venueId, orgId, {
      kind: 'table',
      label: 'T3',
    })
    expect(sp.id.length).toBeGreaterThan(10)
    expect(points.guestPath(slug, sp.id)).toBe(`/m/${slug}?sp=${sp.id}`)
  })
  it('retains optional English content in rows, publish and availability rewrite', async () => {
    const raw = JSON.parse(readFileSync(join(__dirname, 'fixtures/sample-menu.json'), 'utf8'))
    raw.categories[0].nameEn = 'Breakfast'
    raw.categories[0].sections[0].name = 'Sıcak'
    raw.categories[0].sections[0].nameEn = 'Hot dishes'
    raw.categories[0].sections[0].items[0].nameEn = 'Breakfast platter'
    raw.categories[0].sections[0].items[0].descriptionEn = 'For two'
    const draft = await catalog.importDraftFromObject(venueId, orgId, raw)
    expect(draft.items[0]).toMatchObject({ categoryEn: 'Breakfast', subcategoryEn: 'Hot dishes', nameEn: 'Breakfast platter', descriptionEn: 'For two' })
    const pub = await publishing.publishVenueMenu(venueId, orgId, draft.id)
    await prisma.menuItemRow.update({ where: { id: draft.items[0]!.id }, data: { available: false } })
    await publishing.rewritePublishedFromRows(venueId, orgId)
    const snapshot = JSON.parse(await readFile(join(root, slug, 'r' + pub.revision, 'menu.json'), 'utf8'))
    expect(snapshot.categories[0].nameEn).toBe('Breakfast')
    expect(snapshot.categories[0].sections[0].nameEn).toBe('Hot dishes')
    expect(snapshot.categories[0].sections[0].items[0]).toMatchObject({ name: 'Serpme', nameEn: 'Breakfast platter', descriptionEn: 'For two', available: false })
    expect(snapshot.categories[0].sections[0].items[1].nameEn).toBeUndefined()
  })

})
