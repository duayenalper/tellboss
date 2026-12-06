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

  it('records manual subscription and invoice without changing venue plan', async () => {
    const sub = await billing.upsertSubscription(venueId, orgId, ['owner'], {
      billedPlan: 'premium',
      status: 'active',
      note: 'Wire transfer — Dec 2026',
      currentPeriodStart: '2026-12-01T00:00:00.000Z',
      currentPeriodEnd: '2027-01-01T00:00:00.000Z',
    })
    expect(sub.subscription.provider).toBe('manual')
    expect(sub.subscription.billedPlan).toBe('premium')
    expect(sub.venuePlan).toBe('premium')

    const created = await billing.createInvoice(venueId, orgId, ownerId, ['owner'], {
      amountMinor: 499900,
      description: 'Premium cafe — Aralık',
      note: 'Havale',
    })
    expect(created.invoice.status).toBe('issued')
    expect(created.invoice.amountMinor).toBe(499900)

    const paid = await billing.markInvoicePaid(
      venueId,
      orgId,
      created.invoice.id,
      ['owner'],
    )
    expect(paid.invoice.status).toBe('paid')
    expect(paid.invoice.paidAt).toBeTruthy()

    const commercial = await billing.getCommercial(venueId, orgId)
    expect(commercial.subscription?.billedPlan).toBe('premium')
    expect(commercial.invoices[0]?.status).toBe('paid')
    expect(commercial.sync.featureSynced).toBe(true)
    expect(commercial.sync.commercialAligned).toBe(true)
  })

  it('keeps features synced when billedPlan drifts from venue plan', async () => {
    await billing.upsertSubscription(venueId, orgId, ['owner'], {
      billedPlan: 'standart',
      status: 'past_due',
      note: 'Intentional commercial drift',
    })
    const sync = await billing.getFeatureSync(venueId, orgId)
    expect(sync.venuePlan).toBe('premium')
    expect(sync.billedPlan).toBe('standart')
    expect(sync.featureSynced).toBe(true)
    expect(sync.commercialAligned).toBe(false)
    expect(sync.ok).toBe(true)
    expect(sync.features).toContain('sold_out')
  })
})
