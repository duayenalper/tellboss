import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PremiumService } from './premium.service'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('premium branding e2e (pg)', () => {
  const prisma = new PrismaClient()
  const premium = new PremiumService(prisma as never, new EntitlementsService())
  let orgId = ''
  let venueId = ''
  let slug = ''
  let tableId = ''
  let plusVenue = ''
  let plusOrg = ''

  beforeAll(async () => {
    await prisma.$connect()
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    slug = `brand-${ts}`
    const prem = await auth.founderBootstrap({
      orgName: 'Brand Org',
      venueName: 'Brand Cafe',
      slug,
      vertical: 'cafe',
      plan: 'premium',
      ownerEmail: `brand-${ts}@example.com`,
      ownerPassword: 'password-brand-12',
    })
    orgId = prem.organizationId
    venueId = prem.venueId
    const table = await prisma.servicePoint.create({
      data: { venueId, kind: 'table', label: 'T9' },
    })
    tableId = table.id

    const plus = await auth.founderBootstrap({
      orgName: 'Plus Brand Org',
      venueName: 'Plus Brand Cafe',
      slug: `plus-brand-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `plus-brand-${ts}@example.com`,
      ownerPassword: 'password-plus-12',
    })
    plusOrg = plus.organizationId
    plusVenue = plus.venueId
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('updates branding, season, table label and exposes public profile', async () => {
    await premium.updateBranding(venueId, orgId, {
      brandTagline: 'Sahil keyfi',
      brandAccent: '#c4a574',
      locale: 'en-US',
    })
    await premium.upsertSeason(venueId, orgId, { name: 'Yaz menüsü', active: true })
    await premium.setTableGuestLabel(venueId, orgId, tableId, 'Bahçe 9')

    const profile = await premium.getPublicProfile(slug, tableId)
    expect(profile.branding?.tagline).toBe('Sahil keyfi')
    expect(profile.branding?.accent).toBe('#c4a574')
    expect(profile.season?.name).toBe('Yaz menüsü')
    expect(profile.tableLabel).toBe('Bahçe 9')
    expect(profile.i18n).toBe(true)
  })

  it('denies branding on plus cafe', async () => {
    await expect(
      premium.updateBranding(plusVenue, plusOrg, { brandTagline: 'Nope' }),
    ).rejects.toBeInstanceOf(ForbiddenException)
  })
})
