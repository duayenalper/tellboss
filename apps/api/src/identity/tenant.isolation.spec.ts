/**
 * Cross-tenant isolation — runs only when DATABASE_URL is set and migrated.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { AuthService } from './auth.service'
import { VenuesService } from '../venues/venues.service'
import { NotFoundException } from '@nestjs/common'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('tenant isolation (pg)', () => {
  const prisma = new PrismaClient()
  const auth = new AuthService(prisma as never)
  const venues = new VenuesService(prisma as never)
  let orgA: string
  let orgB: string
  let venueA: string

  beforeAll(async () => {
    await prisma.$connect()
    const a = await auth.founderBootstrap({
      orgName: 'Org A',
      venueName: 'Cafe A',
      slug: `cafe-a-${Date.now()}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `a-${Date.now()}@example.com`,
      ownerPassword: 'password-aaaa-12',
    })
    const b = await auth.founderBootstrap({
      orgName: 'Org B',
      venueName: 'Hotel B',
      slug: `hotel-b-${Date.now()}`,
      vertical: 'hotel',
      plan: 'plus',
      ownerEmail: `b-${Date.now()}@example.com`,
      ownerPassword: 'password-bbbb-12',
    })
    orgA = a.organizationId
    orgB = b.organizationId
    venueA = a.venueId
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('denies reading venue with wrong organizationId', async () => {
    await expect(venues.getByIdForOrg(orgB, venueA)).rejects.toBeInstanceOf(
      NotFoundException,
    )
  })

  it('allows reading venue with correct organizationId', async () => {
    const v = await venues.getByIdForOrg(orgA, venueA)
    expect(v.id).toBe(venueA)
  })

  it('revokes session so resolve fails', async () => {
    const email = `rev-${Date.now()}@example.com`
    await auth.founderBootstrap({
      orgName: 'Org Rev',
      venueName: 'Rev Venue',
      slug: `rev-${Date.now()}`,
      vertical: 'cafe',
      plan: 'standart',
      ownerEmail: email,
      ownerPassword: 'password-revv-12',
    })
    const { token } = await auth.login(email, 'password-revv-12')
    await auth.revokeSession(token)
    await expect(auth.resolveSession(token)).rejects.toBeTruthy()
  })
})
