import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  Param,
  Post,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import type { StaffRole } from '@prisma/client'
import { SessionGuard } from '../identity/session.guard'
import { RequestsService } from './requests.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null; role: StaffRole }>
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
  async queue(@Param('venueId') venueId: string, @Req() req: Authed,
    @Query('department') department?: string, @Query('includeResolved') includeResolved?: string) {
    const access = await this.requests.resolveStaffAccess(venueId, req.staffSession?.staffUser.memberships ?? [])
    return this.requests.listQueue(venueId, access.organizationId, { roles: access.roles, department, includeResolved: includeResolved === 'true' })
  }

  @Post('venues/:venueId/requests/:requestId/transition')
  @UseGuards(SessionGuard)
  async transition(
    @Param('venueId') venueId: string,
    @Param('requestId') requestId: string,
    @Body() body: { to: string; expectedVersion: number },
    @Req() req: Authed,
  ) {
    const access = await this.requests.resolveStaffAccess(venueId, req.staffSession?.staffUser.memberships ?? [])
    const request = await this.requests.transition({
      venueId,
      organizationId: access.organizationId,
      roles: access.roles,
      requestId,
      to: body.to,
      expectedVersion: Number(body.expectedVersion),
    })
    return { ok: true, request }
  }

}
