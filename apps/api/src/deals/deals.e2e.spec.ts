/**
 * Premium cafe deal upsert + public live window.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { DealsService } from './deals.service'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('deals e2e (pg)', () => {
  const prisma = new PrismaClient()
  const deals = new DealsService(prisma as never, new EntitlementsService())
  let premiumOrg = ''
  let premiumVenue = ''
  let premiumSlug = ''
  let plusOrg = ''
  let plusVenue = ''

  beforeAll(async () => {
    await prisma.$connect()
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    premiumSlug = `deal-${ts}`
    const prem = await auth.founderBootstrap({
      orgName: 'Deal Org',
      venueName: 'Deal Cafe',
      slug: premiumSlug,
      vertical: 'cafe',
      plan: 'premium',
      ownerEmail: `deal-${ts}@example.com`,
      ownerPassword: 'password-deal-12',
    })
    premiumOrg = prem.organizationId
    premiumVenue = prem.venueId

    const plus = await auth.founderBootstrap({
      orgName: 'Plus Deal Org',
      venueName: 'Plus Deal Cafe',
      slug: `plus-deal-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `plus-deal-${ts}@example.com`,
      ownerPassword: 'password-plus-12',
    })
    plusOrg = plus.organizationId
    plusVenue = plus.venueId
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('upserts deal and exposes live public deal', async () => {
    const saved = await deals.upsertStaff(premiumVenue, premiumOrg, {
      title: '2. kahve bedava',
      body: 'Aynı masada geçerli',
      active: true,
    })
    expect(saved.deal.title).toContain('kahve')

    const pub = await deals.getPublic(premiumSlug)
    expect(pub.deal?.title).toContain('kahve')
  })

  it('hides inactive or future window from public', async () => {
    const future = new Date(Date.now() + 86_400_000).toISOString()
    await deals.upsertStaff(premiumVenue, premiumOrg, {
      title: 'Yarınki fırsat',
      active: true,
      startsAt: future,
    })
    const pub = await deals.getPublic(premiumSlug)
    expect(pub.deal).toBeNull()
  })

  it('denies deal on plus cafe', async () => {
    await expect(
      deals.upsertStaff(plusVenue, plusOrg, { title: 'Nope' }),
    ).rejects.toBeInstanceOf(ForbiddenException)
  })
})
