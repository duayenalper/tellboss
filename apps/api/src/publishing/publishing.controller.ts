import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { PrismaService } from '../prisma/prisma.service'
import { PublishingService } from './publishing.service'
import { ServicePointsService } from './service-points.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
@UseGuards(SessionGuard)
export class PublishingController {
  constructor(
    @Inject(PublishingService) private readonly publishing: PublishingService,
    @Inject(ServicePointsService) private readonly points: ServicePointsService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find(
      (m) => m.venueId === venueId || m.venueId == null,
    )
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }

  @Post('venues/:venueId/publish')
  async publish(
    @Param('venueId') venueId: string,
    @Body() body: { menuVersionId?: string },
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    return this.publishing.publishVenueMenu(venueId, orgId, body?.menuVersionId)
  }

  @Post('venues/:venueId/publish/rollback')
  async rollback(
    @Param('venueId') venueId: string,
    @Body() body: { revision: number },
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    return this.publishing.rollback(venueId, orgId, Number(body.revision))
  }

  @Get('venues/:venueId/service-points')
  async listPoints(@Param('venueId') venueId: string, @Req() req: Authed) {
    const orgId = this.orgId(req, venueId)
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId: orgId },
    })
    if (!venue) throw new UnauthorizedException('venue_not_found')
    const rows = await this.points.list(venueId, orgId)
    return {
      items: rows.map((sp) => ({
        id: sp.id,
        kind: sp.kind,
        label: sp.label,
        active: sp.active,
        printId: sp.id,
        qrPath: this.points.guestPath(venue.slug, sp.id),
      })),
    }
  }

  @Post('venues/:venueId/service-points')
  async createPoint(
    @Param('venueId') venueId: string,
    @Body() body: { kind: string; label: string },
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId: orgId },
    })
    if (!venue) throw new UnauthorizedException('venue_not_found')
    const sp = await this.points.create(venueId, orgId, body)
    return {
      ...sp,
      printId: sp.id,
      qrPath: this.points.guestPath(venue.slug, sp.id),
    }
  }
}
