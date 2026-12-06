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
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { FeedbackService } from './feedback.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
export class FeedbackController {
  constructor(@Inject(FeedbackService) private readonly feedback: FeedbackService) {}

  /** Public guest ingest — no session. */
  @Post('public/venues/:slug/feedback')
  async submit(
    @Param('slug') slug: string,
    @Body()
    body: {
      body?: string
      rating?: number
      contactEmail?: string
      servicePointId?: string
      website?: string
    },
    @Req() req: Request,
  ) {
    const forwarded = req.headers['x-forwarded-for']
    const ip =
      (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined) ||
      req.socket.remoteAddress ||
      null
    return this.feedback.submitPublic({
      slug,
      body: body.body ?? '',
      rating: body.rating,
      contactEmail: body.contactEmail,
      servicePointId: body.servicePointId,
      website: body.website,
      clientIp: ip,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    })
  }

  @Get('venues/:venueId/feedback')
  @UseGuards(SessionGuard)
  async list(
    @Param('venueId') venueId: string,
    @Query('take') take: string | undefined,
    @Req() req: Authed,
  ) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return this.feedback.listForVenue(venueId, hit.organizationId, take ? Number(take) : 50)
  }
}
