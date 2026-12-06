import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  MessageEvent,
  Param,
  Post,
  Query,
  Req,
  Sse,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { Observable, interval, startWith, switchMap } from 'rxjs'
import { SessionGuard } from '../identity/session.guard'
import { GUEST_COOKIE } from '../loyalty/otp'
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
    @Req() req: Request,
  ) {
    const key = idempotencyKey ?? body.idempotencyKey
    const header = req.headers['x-guest-token']
    const fromHeader = Array.isArray(header) ? header[0] : header
    const guestToken = req.cookies?.[GUEST_COOKIE] ?? fromHeader
    const result = await this.orders.createPublic({
      slug,
      servicePointId: body.servicePointId ?? '',
      idempotencyKey: key ?? '',
      note: body.note,
      items: body.items ?? [],
      guestToken,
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

  /** Kitchen board snapshot (open statuses). */
  @Get('venues/:venueId/orders/board')
  @UseGuards(SessionGuard)
  async board(@Param('venueId') venueId: string, @Req() req: Authed) {
    const orgId = this.orgId(req, venueId)
    return this.orders.listBoard(venueId, orgId)
  }

  /**
   * SSE board feed — emits when fingerprint changes (ADR-005 poll/SSE path).
   * Client should HTTP-resync on reconnect; 12s poll remains fallback.
   */
  @Sse('venues/:venueId/orders/stream')
  @UseGuards(SessionGuard)
  stream(@Param('venueId') venueId: string, @Req() req: Authed): Observable<MessageEvent> {
    const orgId = this.orgId(req, venueId)
    let lastFp = ''
    return interval(3000).pipe(
      startWith(0),
      switchMap(async () => {
        const board = await this.orders.listBoard(venueId, orgId)
        const changed = board.fingerprint !== lastFp
        lastFp = board.fingerprint
        return {
          type: changed ? 'board' : 'ping',
          data: changed ? board : { ok: true, fingerprint: board.fingerprint },
        } as MessageEvent
      }),
    )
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
