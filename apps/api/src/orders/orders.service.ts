import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { canTransitionOrder, VENUE_EVENTS, type OrderStatus } from '@tellboss/domain'
import type { VenueOrderStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { LoyaltyService } from '../loyalty/loyalty.service'

export type CreateOrderItemInput = {
  name: string
  quantity: number
  unitPriceMinor: number
}

export type CreateOrderInput = {
  slug: string
  servicePointId: string
  idempotencyKey: string
  note?: string | null
  items: CreateOrderItemInput[]
  /** Opaque guest session token (optional loyalty link). */
  guestToken?: string | null
}

@Injectable()
export class OrdersService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
    @Inject(EventsService) private readonly events: EventsService,
    @Inject(LoyaltyService) private readonly loyalty: LoyaltyService,
  ) {}

  async createPublic(input: CreateOrderInput) {
    const key = input.idempotencyKey.trim()
    if (!key || key.length < 8 || key.length > 128) {
      throw new BadRequestException('invalid_idempotency_key')
    }
    if (!input.items?.length) throw new BadRequestException('items_required')
    for (const item of input.items) {
      if (!item.name?.trim()) throw new BadRequestException('invalid_item_name')
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        throw new BadRequestException('invalid_quantity')
      }
      if (!Number.isInteger(item.unitPriceMinor) || item.unitPriceMinor < 0) {
        throw new BadRequestException('invalid_price')
      }
    }

    const venue = await this.prisma.venue.findUnique({
      where: { slug: input.slug },
      include: { plan: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    const canOrder = this.entitlements.assert(
      venue.plan.plan,
      venue.vertical,
      'ordering',
    )
    const canRoomService = this.entitlements.assert(
      venue.plan.plan,
      venue.vertical,
      'room_service',
    )
    if (!canOrder && !canRoomService) {
      throw new ForbiddenException('feature_not_entitled')
    }

    const sp = await this.prisma.servicePoint.findFirst({
      where: { id: input.servicePointId, venueId: venue.id, active: true },
    })
    if (!sp) throw new BadRequestException('invalid_service_point')
    if (canRoomService && !canOrder && sp.kind !== 'room') {
      throw new BadRequestException('room_service_requires_room')
    }

    if (canOrder && sp.kind !== 'table' && sp.kind !== 'counter') {
      throw new BadRequestException('table_order_requires_table')
    }

    const existing = await this.prisma.venueOrder.findUnique({
      where: {
        venueId_idempotencyKey: { venueId: venue.id, idempotencyKey: key },
      },
      include: { items: { orderBy: { sortOrder: 'asc' } }, servicePoint: { select: { label: true, guestLabel: true, kind: true } } },
    })
    if (existing) return { order: existing, replayed: true }

    // Published catalog is authoritative. A replay of an already accepted order
    // remains valid even if the menu has changed since its original submission.
    const published = await this.prisma.menuVersion.findFirst({
      where: { venueId: venue.id, status: 'published' },
      orderBy: { revision: 'desc' },
      include: { items: true },
    })
    if (!published) throw new BadRequestException('published_menu_not_found')
    const validated = input.items.map(item => {
      const named = published.items.filter(row => row.name === item.name.trim())
      if (!named.length) throw new BadRequestException('catalog_item_not_found')
      const priced = named.filter(row => row.priceMinor === item.unitPriceMinor)
      if (!priced.length) throw new BadRequestException('catalog_price_changed')
      if (priced.some(row => !row.available)) throw new BadRequestException('catalog_item_unavailable')
      return { name: priced[0]!.name, quantity: item.quantity, unitPriceMinor: priced[0]!.priceMinor! }
    })

    const guestAccountId = await this.loyalty.resolveGuestAccountId(
      venue.id,
      input.guestToken,
    )

    try {
      const order = await this.prisma.venueOrder.create({
        data: {
          venueId: venue.id,
          servicePointId: sp.id,
          idempotencyKey: key,
          note: input.note?.trim() || null,
          guestAccountId,
          status: 'RECEIVED',
          version: 1,
          items: {
            create: validated.map((item, sortOrder) => ({
              name: item.name.trim(),
              quantity: item.quantity,
              unitPriceMinor: item.unitPriceMinor,
              sortOrder,
            })),
          },
        },
        include: { items: { orderBy: { sortOrder: 'asc' } }, servicePoint: { select: { label: true, guestLabel: true, kind: true } } },
      })
      await this.events.append({
        venueId: venue.id,
        type: VENUE_EVENTS.ORDER_CREATED,
        servicePointId: sp.id,
        aggregateType: 'order',
        aggregateId: order.id,
        payload: {
          status: order.status,
          itemCount: order.items.length,
          guestLinked: Boolean(guestAccountId),
          publicOrderCode: order.publicOrderCode,
        },
      })
      return { order, replayed: false }
    } catch (err) {
      // Race on unique idempotency — return winner
      const again = await this.prisma.venueOrder.findUnique({
        where: {
          venueId_idempotencyKey: { venueId: venue.id, idempotencyKey: key },
        },
        include: { items: { orderBy: { sortOrder: 'asc' } }, servicePoint: { select: { label: true, guestLabel: true, kind: true } } },
      })
      if (again) return { order: again, replayed: true }
      throw err
    }
  }

  async listForVenue(venueId: string, organizationId: string, take = 50) {
    await this.assertOrderStaffAccess(venueId, organizationId)
    const items = await this.prisma.venueOrder.findMany({
      where: { venueId },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(take, 1), 100),
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    })
    return { items }
  }

  /** Open kitchen / room-service board columns. */
  async listBoard(venueId: string, organizationId: string) {
    await this.assertOrderStaffAccess(venueId, organizationId)
    const items = await this.prisma.venueOrder.findMany({
      where: {
        venueId,
        status: { in: ['RECEIVED', 'PREPARING', 'READY'] },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: {
        items: { orderBy: { sortOrder: 'asc' } },
        servicePoint: { select: { id: true, label: true, guestLabel: true, kind: true } },
      },
    })
    const fingerprint = items.map((o) => `${o.id}:${o.version}:${o.status}`).join('|')
    return { items, fingerprint }
  }

  async transition(input: {
    venueId: string
    organizationId: string
    orderId: string
    to: string
    expectedVersion: number
  }) {
    await this.assertOrderStaffAccess(input.venueId, input.organizationId)

    const to = input.to as OrderStatus
    if (!['RECEIVED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'].includes(to)) {
      throw new BadRequestException('invalid_status')
    }

    const order = await this.prisma.venueOrder.findFirst({
      where: { id: input.orderId, venueId: input.venueId },
    })
    if (!order) throw new NotFoundException('order_not_found')

    if (order.version !== input.expectedVersion) {
      throw new ConflictException('version_conflict')
    }

    const from = order.status as OrderStatus
    if (!canTransitionOrder(from, to)) {
      throw new BadRequestException('invalid_transition')
    }

    const updated = await this.prisma.venueOrder.updateMany({
      where: {
        id: order.id,
        venueId: input.venueId,
        version: input.expectedVersion,
        status: order.status,
      },
      data: {
        status: to as VenueOrderStatus,
        version: { increment: 1 },
      },
    })
    if (updated.count !== 1) throw new ConflictException('version_conflict')

    const fresh = await this.prisma.venueOrder.findUniqueOrThrow({
      where: { id: order.id },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    })
    await this.events.append({
      venueId: input.venueId,
      type: VENUE_EVENTS.ORDER_STATUS_CHANGED,
      servicePointId: fresh.servicePointId,
      aggregateType: 'order',
      aggregateId: fresh.id,
      payload: { from, to: fresh.status, version: fresh.version },
    })
    if (fresh.status === 'COMPLETED') {
      await this.loyalty.creditOrderCompleted({
        venueId: input.venueId,
        orderId: fresh.id,
        guestAccountId: fresh.guestAccountId,
      })
    }
    return fresh
  }

  /** Cafe kitchen_board or premium hotel room_service staff access. */
  private async assertOrderStaffAccess(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    const ok =
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'kitchen_board') ||
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'room_service')
    if (!ok) throw new ForbiddenException('feature_not_entitled')
    return venue
  }

}
