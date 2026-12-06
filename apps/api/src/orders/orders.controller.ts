import {
  Body,
  Controller,
  Get,
  Headers,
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
import { OrdersService } from './orders.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
export class OrdersController {
  constructor(@Inject(OrdersService) private readonly orders: OrdersService) {}

  /** Guest create — requires Idempotency-Key + opaque servicePointId. */
  @Post('public/venues/:slug/orders')
  async create(
    @Param('slug') slug: string,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body()
    body: {
      servicePointId?: string
      note?: string
      items?: Array<{ name: string; quantity: number; unitPriceMinor: number }>
      idempotencyKey?: string
    },
  ) {
    const key = idempotencyKey ?? body.idempotencyKey
    const result = await this.orders.createPublic({
      slug,
      servicePointId: body.servicePointId ?? '',
      idempotencyKey: key ?? '',
      note: body.note,
      items: body.items ?? [],
    })
    return {
      ok: true,
      replayed: result.replayed,
      order: result.order,
    }
  }

  @Get('venues/:venueId/orders')
  @UseGuards(SessionGuard)
  async list(
    @Param('venueId') venueId: string,
    @Query('take') take: string | undefined,
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    return this.orders.listForVenue(venueId, orgId, take ? Number(take) : 50)
  }

  @Post('venues/:venueId/orders/:orderId/transition')
  @UseGuards(SessionGuard)
  async transition(
    @Param('venueId') venueId: string,
    @Param('orderId') orderId: string,
    @Body() body: { to: string; expectedVersion: number },
    @Req() req: Authed,
  ) {
    const orgId = this.orgId(req, venueId)
    const order = await this.orders.transition({
      venueId,
      organizationId: orgId,
      orderId,
      to: body.to,
      expectedVersion: Number(body.expectedVersion),
    })
    return { ok: true, order }
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
