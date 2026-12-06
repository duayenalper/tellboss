import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { PlanId, StaffRole, SubscriptionStatus } from '@prisma/client'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { BillingService } from './billing.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      id: string
      memberships: Array<{
        organizationId: string
        venueId: string | null
        role: StaffRole
      }>
    }
  }
}

@Controller('v1')
export class BillingController {
  constructor(@Inject(BillingService) private readonly billing: BillingService) {}

  @Get('venues/:venueId/plan')
  @UseGuards(SessionGuard)
  async getPlan(@Param('venueId') venueId: string, @Req() req: Authed) {
    const ctx = this.membership(req, venueId)
    return this.billing.getVenuePlan(venueId, ctx.organizationId)
  }

  @Put('venues/:venueId/plan')
  @UseGuards(SessionGuard)
  async putPlan(
    @Param('venueId') venueId: string,
    @Body() body: { plan?: PlanId; reason?: string },
    @Req() req: Authed,
  ) {
    const ctx = this.membership(req, venueId)
    if (!body.plan) throw new BadRequestException('invalid_plan')
    return this.billing.assignPlan(
      venueId,
      ctx.organizationId,
      ctx.staffUserId,
      ctx.roles,
      { plan: body.plan, reason: body.reason ?? '' },
    )
  }

  @Get('venues/:venueId/billing')
  @UseGuards(SessionGuard)
  async getBilling(@Param('venueId') venueId: string, @Req() req: Authed) {
    const ctx = this.membership(req, venueId)
    return this.billing.getCommercial(venueId, ctx.organizationId)
  }

  @Get('venues/:venueId/billing/sync')
  @UseGuards(SessionGuard)
  async getSync(@Param('venueId') venueId: string, @Req() req: Authed) {
    const ctx = this.membership(req, venueId)
    return this.billing.getFeatureSync(venueId, ctx.organizationId)
  }

  @Put('venues/:venueId/billing/subscription')
  @UseGuards(SessionGuard)
  async putSubscription(
    @Param('venueId') venueId: string,
    @Body()
    body: {
      billedPlan?: PlanId
      status?: SubscriptionStatus
      note?: string | null
      currentPeriodStart?: string | null
      currentPeriodEnd?: string | null
      externalId?: string | null
    },
    @Req() req: Authed,
  ) {
    const ctx = this.membership(req, venueId)
    if (!body.billedPlan) throw new BadRequestException('invalid_plan')
    return this.billing.upsertSubscription(venueId, ctx.organizationId, ctx.roles, {
      billedPlan: body.billedPlan,
      status: body.status,
      note: body.note,
      currentPeriodStart: body.currentPeriodStart,
      currentPeriodEnd: body.currentPeriodEnd,
      externalId: body.externalId,
    })
  }

  @Post('venues/:venueId/billing/invoices')
  @UseGuards(SessionGuard)
  async postInvoice(
    @Param('venueId') venueId: string,
    @Body()
    body: {
      amountMinor?: number
      description?: string
      note?: string | null
      currency?: string
    },
    @Req() req: Authed,
  ) {
    const ctx = this.membership(req, venueId)
    return this.billing.createInvoice(
      venueId,
      ctx.organizationId,
      ctx.staffUserId,
      ctx.roles,
      {
        amountMinor: body.amountMinor ?? -1,
        description: body.description ?? '',
        note: body.note,
        currency: body.currency,
      },
    )
  }

  @Post('venues/:venueId/billing/invoices/:invoiceId/paid')
  @UseGuards(SessionGuard)
  async payInvoice(
    @Param('venueId') venueId: string,
    @Param('invoiceId') invoiceId: string,
    @Req() req: Authed,
  ) {
    const ctx = this.membership(req, venueId)
    return this.billing.markInvoicePaid(
      venueId,
      ctx.organizationId,
      invoiceId,
      ctx.roles,
    )
  }

  private membership(req: Authed, venueId: string) {
    const user = req.staffSession?.staffUser
    if (!user) throw new UnauthorizedException('unauthenticated')
    const hits = user.memberships.filter((m) => m.venueId === venueId || m.venueId == null)
    if (hits.length === 0) throw new UnauthorizedException('no_membership')
    return {
      organizationId: hits[0]!.organizationId,
      staffUserId: user.id,
      roles: hits.map((h) => h.role),
    }
  }
}
