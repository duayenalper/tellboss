import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { BadRequestException, ForbiddenException } from '@nestjs/common'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { BillingService } from './billing.service'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('billing plan assign e2e (pg)', () => {
  const prisma = new PrismaClient()
  const billing = new BillingService(prisma as never, new EntitlementsService())
  let orgId = ''
  let venueId = ''
  let ownerId = ''

  beforeAll(async () => {
    await prisma.$connect()
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    const seeded = await auth.founderBootstrap({
      orgName: 'Billing Org',
      venueName: 'Billing Cafe',
      slug: `bill-${ts}`,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `bill-${ts}@example.com`,
      ownerPassword: 'password-bill-12',
    })
    orgId = seeded.organizationId
    venueId = seeded.venueId
    ownerId = seeded.staffUserId
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('assigns premium with audit reason and syncs features', async () => {
    const result = await billing.assignPlan(
      venueId,
      orgId,
      ownerId,
      ['owner', 'platform_admin'],
      { plan: 'premium', reason: 'Pilot upgrade — signed R4' },
    )
    expect(result.fromPlan).toBe('plus')
    expect(result.plan).toBe('premium')
    expect(result.revision).toBe(2)
    expect(result.features).toContain('sold_out')
    expect(result.features).toContain('deal')

    const view = await billing.getVenuePlan(venueId, orgId)
    expect(view.plan).toBe('premium')
    expect(view.reason).toBe('Pilot upgrade — signed R4')
    expect(view.history[0]?.toPlan).toBe('premium')
    expect(view.history[0]?.fromPlan).toBe('plus')
  })

  it('rejects kitchen role and unchanged plan', async () => {
    await expect(
      billing.assignPlan(venueId, orgId, ownerId, ['kitchen'], {
        plan: 'plus',
        reason: 'Downgrade attempt',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException)

    await expect(
      billing.assignPlan(venueId, orgId, ownerId, ['owner'], {
        plan: 'premium',
        reason: 'Same plan again',
      }),
    ).rejects.toBeInstanceOf(BadRequestException)
  })
})
