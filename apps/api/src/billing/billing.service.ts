import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import type {
  InvoiceStatus,
  PlanId,
  StaffRole,
  SubscriptionStatus,
} from '@prisma/client'
import { featuresMatchPlan, sortedFeatures } from '@tellboss/domain'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PrismaService } from '../prisma/prisma.service'

const PLAN_IDS: PlanId[] = ['standart', 'plus', 'premium']
const BILLING_ROLES = new Set<StaffRole>(['owner', 'platform_admin'])
const SUB_STATUSES: SubscriptionStatus[] = ['trial', 'active', 'past_due', 'cancelled']

@Injectable()
export class BillingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
  ) {}

  async getVenuePlan(venueId: string, organizationId: string) {
    const venue = await this.loadVenue(venueId, organizationId)
    const assignment = venue.plan
    if (!assignment) throw new NotFoundException('plan_missing')
    const features = [...this.entitlements.forVenue(assignment.plan, venue.vertical)].sort()
    const history = await this.prisma.planChangeLog.findMany({
      where: { venueId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return {
      venueId: venue.id,
      organizationId: venue.organizationId,
      name: venue.name,
      vertical: venue.vertical,
      plan: assignment.plan,
      revision: assignment.revision,
      reason: assignment.reason,
      effectiveFrom: assignment.effectiveFrom,
      features,
      history,
    }
  }

  async assignPlan(
    venueId: string,
    organizationId: string,
    actorStaffUserId: string,
    actorRoles: StaffRole[],
    input: { plan: PlanId; reason: string },
  ) {
    this.assertBillingRole(actorRoles)
    if (!PLAN_IDS.includes(input.plan)) throw new BadRequestException('invalid_plan')
    const reason = (input.reason ?? '').trim()
    if (reason.length < 3 || reason.length > 240) {
      throw new BadRequestException('invalid_reason')
    }

    const venue = await this.loadVenue(venueId, organizationId)
    const current = venue.plan
    if (!current) throw new NotFoundException('plan_missing')
    if (current.plan === input.plan) {
      throw new BadRequestException('plan_unchanged')
    }

    const nextRevision = current.revision + 1
    const updated = await this.prisma.$transaction(async (tx) => {
      const assignment = await tx.planAssignment.update({
        where: { venueId },
        data: {
          plan: input.plan,
          revision: nextRevision,
          reason,
          effectiveFrom: new Date(),
        },
      })
      await tx.planChangeLog.create({
        data: {
          venueId,
          fromPlan: current.plan,
          toPlan: input.plan,
          reason,
          actorStaffUserId,
          revision: nextRevision,
        },
      })
      return assignment
    })

    const features = [...this.entitlements.forVenue(updated.plan, venue.vertical)].sort()
    return {
      venueId,
      plan: updated.plan,
      revision: updated.revision,
      reason: updated.reason,
      effectiveFrom: updated.effectiveFrom,
      features,
      fromPlan: current.plan,
    }
  }

  async getCommercial(venueId: string, organizationId: string) {
    const venue = await this.loadVenue(venueId, organizationId)
    const subscription = await this.prisma.orgSubscription.findUnique({
      where: { organizationId: venue.organizationId },
    })
    const invoices = await this.prisma.manualInvoice.findMany({
      where: { organizationId: venue.organizationId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    const sync = await this.buildSyncReport(venue, subscription?.billedPlan ?? null)
    return {
      organizationId: venue.organizationId,
      venuePlan: venue.plan?.plan ?? null,
      subscription,
      invoices,
      sync,
    }
  }

  /** Feature flags must follow venue PlanAssignment — not OrgSubscription.billedPlan. */
  async getFeatureSync(venueId: string, organizationId: string) {
    const venue = await this.loadVenue(venueId, organizationId)
    const subscription = await this.prisma.orgSubscription.findUnique({
      where: { organizationId: venue.organizationId },
    })
    return this.buildSyncReport(venue, subscription?.billedPlan ?? null)
  }

  async upsertSubscription(
    venueId: string,
    organizationId: string,
    actorRoles: StaffRole[],
    input: {
      billedPlan: PlanId
      status?: SubscriptionStatus
      note?: string | null
      currentPeriodStart?: string | null
      currentPeriodEnd?: string | null
      externalId?: string | null
    },
  ) {
    this.assertBillingRole(actorRoles)
    if (!PLAN_IDS.includes(input.billedPlan)) throw new BadRequestException('invalid_plan')
    const status = input.status ?? 'active'
    if (!SUB_STATUSES.includes(status)) throw new BadRequestException('invalid_status')
    const note = input.note?.trim() || null
    if (note && note.length > 240) throw new BadRequestException('invalid_note')

    const venue = await this.loadVenue(venueId, organizationId)
    const periodStart = parseOptionalDate(input.currentPeriodStart)
    const periodEnd = parseOptionalDate(input.currentPeriodEnd)

    const subscription = await this.prisma.orgSubscription.upsert({
      where: { organizationId: venue.organizationId },
      create: {
        organizationId: venue.organizationId,
        billedPlan: input.billedPlan,
        status,
        provider: 'manual',
        note,
        externalId: input.externalId?.trim() || null,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
      },
      update: {
        billedPlan: input.billedPlan,
        status,
        note,
        externalId: input.externalId?.trim() || null,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
      },
    })
    return { subscription, venuePlan: venue.plan?.plan ?? null }
  }

  async createInvoice(
    venueId: string,
    organizationId: string,
    actorStaffUserId: string,
    actorRoles: StaffRole[],
    input: {
      amountMinor: number
      description: string
      note?: string | null
      currency?: string
    },
  ) {
    this.assertBillingRole(actorRoles)
    const amount = Number(input.amountMinor)
    if (!Number.isInteger(amount) || amount < 0) {
      throw new BadRequestException('invalid_amount')
    }
    const description = (input.description ?? '').trim()
    if (description.length < 2 || description.length > 160) {
      throw new BadRequestException('invalid_description')
    }
    const note = input.note?.trim() || null
    const currency = (input.currency ?? 'TRY').trim().toUpperCase() || 'TRY'
    if (currency.length !== 3) throw new BadRequestException('invalid_currency')

    const venue = await this.loadVenue(venueId, organizationId)
    const invoice = await this.prisma.manualInvoice.create({
      data: {
        organizationId: venue.organizationId,
        amountMinor: amount,
        currency,
        description,
        note,
        status: 'issued',
        createdByStaffUserId: actorStaffUserId,
      },
    })
    return { invoice }
  }

  async markInvoicePaid(
    venueId: string,
    organizationId: string,
    invoiceId: string,
    actorRoles: StaffRole[],
  ) {
    this.assertBillingRole(actorRoles)
    await this.loadVenue(venueId, organizationId)
    const existing = await this.prisma.manualInvoice.findFirst({
      where: { id: invoiceId, organizationId },
    })
    if (!existing) throw new NotFoundException('invoice_not_found')
    if (existing.status === 'paid') throw new BadRequestException('invoice_already_paid')
    if (existing.status === 'void') throw new BadRequestException('invoice_void')

    const invoice = await this.prisma.manualInvoice.update({
      where: { id: invoiceId },
      data: { status: 'paid' satisfies InvoiceStatus, paidAt: new Date() },
    })
    return { invoice }
  }

  private assertBillingRole(actorRoles: StaffRole[]) {
    if (!actorRoles.some((r) => BILLING_ROLES.has(r))) {
      throw new ForbiddenException('billing_forbidden')
    }
  }

  private async loadVenue(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    return venue
  }

  private async buildSyncReport(
    venue: {
      id: string
      slug: string
      vertical: 'cafe' | 'hotel'
      organizationId: string
      plan: { plan: PlanId } | null
    },
    billedPlan: PlanId | null,
  ) {
    if (!venue.plan) throw new NotFoundException('plan_missing')
    const venuePlan = venue.plan.plan
    const expectedFeatures = sortedFeatures(venuePlan, venue.vertical)
    const staffFeatures = [
      ...this.entitlements.forVenue(venuePlan, venue.vertical),
    ].sort()
    const featureSynced = featuresMatchPlan(venuePlan, venue.vertical, staffFeatures)
    const commercialAligned = billedPlan == null || billedPlan === venuePlan
    return {
      venueId: venue.id,
      slug: venue.slug,
      vertical: venue.vertical,
      venuePlan,
      billedPlan,
      expectedFeatures,
      features: staffFeatures,
      featureSynced,
      commercialAligned,
      ok: featureSynced,
    }
  }
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === '') return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) throw new BadRequestException('invalid_date')
  return d
}
