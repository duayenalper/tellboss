import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Put,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { PremiumService } from './premium.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
export class PremiumController {
  constructor(@Inject(PremiumService) private readonly premium: PremiumService) {}

  @Get('public/venues/:slug/profile')
  async publicProfile(
    @Param('slug') slug: string,
    @Query('sp') servicePointId?: string,
  ) {
    return this.premium.getPublicProfile(slug, servicePointId)
  }

  @Get('venues/:venueId/branding')
  @UseGuards(SessionGuard)
  async getBranding(@Param('venueId') venueId: string, @Req() req: Authed) {
    return this.premium.getStaffBranding(venueId, this.orgId(req, venueId))
  }

  @Put('venues/:venueId/branding')
  @UseGuards(SessionGuard)
  async putBranding(
    @Param('venueId') venueId: string,
    @Body()
    body: {
      brandTagline?: string | null
      brandAccent?: string | null
      brandLogoUrl?: string | null
      locale?: string
    },
    @Req() req: Authed,
  ) {
    return this.premium.updateBranding(venueId, this.orgId(req, venueId), body)
  }

  @Get('venues/:venueId/season')
  @UseGuards(SessionGuard)
  async getSeason(@Param('venueId') venueId: string, @Req() req: Authed) {
    return this.premium.getSeason(venueId, this.orgId(req, venueId))
  }

  @Put('venues/:venueId/season')
  @UseGuards(SessionGuard)
  async putSeason(
    @Param('venueId') venueId: string,
    @Body() body: { name?: string; active?: boolean },
    @Req() req: Authed,
  ) {
    return this.premium.upsertSeason(venueId, this.orgId(req, venueId), {
      name: body.name ?? '',
      active: body.active,
    })
  }

  @Get('venues/:venueId/table-labels')
  @UseGuards(SessionGuard)
  async listLabels(@Param('venueId') venueId: string, @Req() req: Authed) {
    return this.premium.listTableLabels(venueId, this.orgId(req, venueId))
  }

  @Patch('venues/:venueId/table-labels/:servicePointId')
  @UseGuards(SessionGuard)
  async patchLabel(
    @Param('venueId') venueId: string,
    @Param('servicePointId') servicePointId: string,
    @Body() body: { guestLabel?: string | null },
    @Req() req: Authed,
  ) {
    const item = await this.premium.setTableGuestLabel(
      venueId,
      this.orgId(req, venueId),
      servicePointId,
      body.guestLabel ?? null,
    )
    return { ok: true, item }
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
