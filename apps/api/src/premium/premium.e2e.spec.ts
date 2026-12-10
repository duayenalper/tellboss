import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { BadRequestException, ForbiddenException } from '@nestjs/common'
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
  let plusSlug = ''
  let hotelVenue = ''
  let hotelOrg = ''
  let hotelSlug = ''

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
    plusSlug = `plus-brand-${ts}`
    plusOrg = plus.organizationId
    plusVenue = plus.venueId
    hotelSlug = `hotel-brand-${ts}`
    const hotel = await auth.founderBootstrap({
      orgName: 'Hotel Brand Org', venueName: 'Brand Hotel', slug: hotelSlug,
      vertical: 'hotel', plan: 'premium', ownerEmail: `${hotelSlug}@example.com`,
      ownerPassword: 'password-hotel-12',
    })
    hotelVenue = hotel.venueId
    hotelOrg = hotel.organizationId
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
    expect((await premium.getPublicProfile(plusSlug)).branding).toBeNull()
  })
  it('exposes basic Plus QR labels without enabling custom premium labels', async () => {
    const point = await prisma.servicePoint.create({ data: { venueId: plusVenue, kind: 'table', label: 'T1', guestLabel: 'Premium-only label' } })
    const profile = await premium.getPublicProfile(plusSlug, point.id)
    expect(profile.tableLabel).toBe('T1')
    expect(profile.features).not.toContain('table_labels')
    expect((await premium.getPublicProfile(plusSlug, tableId)).tableLabel).toBeNull()
  })

  it('supports hotel branding but keeps cafe-only season and labels gated', async () => {
    const staff = await premium.getStaffBranding(hotelVenue, hotelOrg)
    expect(staff.features).toContain('full_branding')
    expect(staff.features).not.toContain('season_menu')
    expect(staff.features).not.toContain('table_labels')
    await premium.updateBranding(hotelVenue, hotelOrg, { brandLogoUrl: 'https://example.com/logo.png', brandTagline: 'Welcome', brandAccent: '#123456', locale: 'en-US' })
    await premium.updateBranding(hotelVenue, hotelOrg, { locale: 'tr-TR' })
    const profile = await premium.getPublicProfile(hotelSlug)
    expect(profile.branding).toEqual({ tagline: 'Welcome', accent: '#123456', logoUrl: 'https://example.com/logo.png' })
    expect(profile.locale).toBe('tr-TR')
    expect(profile.season).toBeNull()
    await expect(premium.upsertSeason(hotelVenue, hotelOrg, { name: 'Summer' })).rejects.toBeInstanceOf(ForbiddenException)
    await expect(premium.updateBranding(hotelVenue, hotelOrg, { brandLogoUrl: 'file:///logo.png' })).rejects.toBeInstanceOf(BadRequestException)
    await premium.updateBranding(hotelVenue, hotelOrg, { brandLogoUrl: null })
    expect((await premium.getPublicProfile(hotelSlug)).branding?.logoUrl).toBeNull()
  })

})
