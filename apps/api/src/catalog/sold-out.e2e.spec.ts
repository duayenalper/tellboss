/**
 * Premium cafe sold_out toggle → published snapshot rewrite.
 */
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PublishingService } from '../publishing/publishing.service'
import { LocalSnapshotStore } from '../publishing/snapshot-store'
import { CatalogService } from './catalog.service'
import { MENU_SCHEMA } from '@tellboss/menu-core'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('sold_out e2e (pg)', () => {
  const prisma = new PrismaClient()
  let root = ''
  let catalog!: CatalogService
  let publishing!: PublishingService
  let premiumOrg = ''
  let premiumVenue = ''
  let premiumSlug = ''
  let plusOrg = ''
  let plusVenue = ''

  beforeAll(async () => {
    await prisma.$connect()
    root = await mkdtemp(join(tmpdir(), 'tb-sold-'))
    const store = new LocalSnapshotStore(root)
    publishing = new PublishingService(prisma as never, store)
    catalog = new CatalogService(
      prisma as never,
      new EntitlementsService(),
      publishing,
    )
    const auth = new AuthService(prisma as never)
    const ts = Date.now()

    premiumSlug = `prem-cafe-${ts}`
    const prem = await auth.founderBootstrap({
      orgName: 'Prem Cafe Org',
      venueName: 'Prem Cafe',
      slug: premiumSlug,
      vertical: 'cafe',
      plan: 'premium',
      ownerEmail: `prem-cafe-${ts}@example.com`,
      ownerPassword: 'password-prem-12',
    })
    premiumOrg = prem.organizationId
    premiumVenue = prem.venueId

    const plus = await auth.founderBootstrap({
      orgName: 'Plus Cafe Org',
      venueName: 'Plus Cafe',
      slug: `plus-cafe-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `plus-cafe-${ts}@example.com`,
      ownerPassword: 'password-plus-12',
    })
    plusOrg = plus.organizationId
    plusVenue = plus.venueId

    const menu = {
      schema: MENU_SCHEMA,
      exportedAt: new Date().toISOString(),
      venueName: 'Prem Cafe',
      currency: 'TRY' as const,
      source: { fileName: 'm.json', method: 'manual' as const },
      categories: [
        {
          name: 'İçecek',
          sections: [
            {
              name: null,
              items: [
                { name: 'Çay', price: 40, description: '', available: true },
                { name: 'Kahve', price: 80, description: '', available: true },
              ],
            },
          ],
        },
      ],
    }
    const draft = await catalog.importDraftFromObject(premiumVenue, premiumOrg, menu)
    await publishing.publishVenueMenu(premiumVenue, premiumOrg, draft.id)
  })

  afterAll(async () => {
    if (root) await rm(root, { recursive: true, force: true })
    await prisma.$disconnect()
  })

  it('lists published items and toggles sold_out into snapshot', async () => {
    const listed = await catalog.listPublishedItems(premiumVenue, premiumOrg)
    expect(listed.items.length).toBe(2)
    const cay = listed.items.find((i) => i.name === 'Çay')
    expect(cay).toBeTruthy()

    const result = await catalog.setItemAvailable(
      premiumVenue,
      premiumOrg,
      cay!.id,
      false,
    )
    expect(result.item.available).toBe(false)

    const raw = await readFile(
      join(root, premiumSlug, `r${listed.revision}`, 'menu.json'),
      'utf8',
    )
    expect(raw).toContain('"name":"Çay"')
    expect(raw).toMatch(/"name":"Çay"[^}]*"available":false/)
  })

  it('denies sold_out on plus cafe', async () => {
    await expect(catalog.listPublishedItems(plusVenue, plusOrg)).rejects.toBeInstanceOf(
      ForbiddenException,
    )
  })
})
