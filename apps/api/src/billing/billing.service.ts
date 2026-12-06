import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import type { PlanId, StaffRole } from '@prisma/client'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PrismaService } from '../prisma/prisma.service'

const PLAN_IDS: PlanId[] = ['standart', 'plus', 'premium']
const BILLING_ROLES = new Set<StaffRole>(['owner', 'platform_admin'])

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
    if (!actorRoles.some((r) => BILLING_ROLES.has(r))) {
      throw new ForbiddenException('billing_forbidden')
    }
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

  private async loadVenue(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    return venue
  }
}
