import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { RequestsService } from './requests.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
export class RequestsController {
  constructor(@Inject(RequestsService) private readonly requests: RequestsService) {}

  @Post('public/venues/:slug/requests')
  async create(
    @Param('slug') slug: string,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body()
    body: {
      servicePointId?: string
      body?: string
      kind?: string
      department?: string
      idempotencyKey?: string
    },
  ) {
    const key = idempotencyKey ?? body.idempotencyKey
    const result = await this.requests.createPublic({
      slug,
      servicePointId: body.servicePointId ?? '',
      idempotencyKey: key ?? '',
      body: body.body ?? '',
      kind: body.kind,
      department: body.department,
    })
    return { ok: true, replayed: result.replayed, request: result.request }
  }

  @Get('venues/:venueId/requests/queue')
  @UseGuards(SessionGuard)
  async queue(@Param('venueId') venueId: string, @Req() req: Authed) {
    return this.requests.listQueue(venueId, this.orgId(req, venueId))
  }

  @Post('venues/:venueId/requests/:requestId/transition')
  @UseGuards(SessionGuard)
  async transition(
    @Param('venueId') venueId: string,
    @Param('requestId') requestId: string,
    @Body() body: { to: string; expectedVersion: number },
    @Req() req: Authed,
  ) {
    const request = await this.requests.transition({
      venueId,
      organizationId: this.orgId(req, venueId),
      requestId,
      to: body.to,
      expectedVersion: Number(body.expectedVersion),
    })
    return { ok: true, request }
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
