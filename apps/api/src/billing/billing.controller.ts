import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { PlanId, StaffRole } from '@prisma/client'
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
