import {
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
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { DealsService } from './deals.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
export class DealsController {
  constructor(@Inject(DealsService) private readonly deals: DealsService) {}

  @Get('public/venues/:slug/deal')
  async publicDeal(@Param('slug') slug: string) {
    return this.deals.getPublic(slug)
  }

  @Get('venues/:venueId/deal')
  @UseGuards(SessionGuard)
  async get(@Param('venueId') venueId: string, @Req() req: Authed) {
    return this.deals.getStaff(venueId, this.orgId(req, venueId))
  }

  @Put('venues/:venueId/deal')
  @UseGuards(SessionGuard)
  async upsert(
    @Param('venueId') venueId: string,
    @Body()
    body: {
      title?: string
      titleEn?: string | null
      body?: string
      bodyEn?: string | null
      active?: boolean
      startsAt?: string | null
      endsAt?: string | null
    },
    @Req() req: Authed,
  ) {
    return this.deals.upsertStaff(venueId, this.orgId(req, venueId), {
      title: body.title ?? '',
      titleEn: body.titleEn,
      body: body.body,
      bodyEn: body.bodyEn,
      active: body.active,
      startsAt: body.startsAt,
      endsAt: body.endsAt,
    })
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
