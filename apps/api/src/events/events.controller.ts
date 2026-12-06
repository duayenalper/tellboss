import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { StaffRole } from '@prisma/client'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { EventsService } from './events.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{
        organizationId: string
        venueId: string | null
        role: StaffRole
      }>
    }
  }
}

@Controller('v1')
export class EventsController {
  constructor(@Inject(EventsService) private readonly events: EventsService) {}

  @Post('public/venues/:slug/visits')
  async publicVisit(
    @Param('slug') slug: string,
    @Body() body: { servicePointId?: string | null },
  ) {
    return this.events.recordVisit(slug, body.servicePointId)
  }

  @Get('venues/:venueId/events')
  @UseGuards(SessionGuard)
  async list(
    @Param('venueId') venueId: string,
    @Query('limit') limit: string | undefined,
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    const n = limit ? Number(limit) : 50
    return this.events.listForVenue(venueId, orgId, Number.isFinite(n) ? n : 50)
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
