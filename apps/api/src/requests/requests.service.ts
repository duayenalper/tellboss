import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { canTransitionRequest, VENUE_EVENTS, type RequestStatus } from '@tellboss/domain'
import type { VenueRequestKind, VenueRequestStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'

const KINDS = new Set<VenueRequestKind>([
  'housekeeping',
  'frontdesk',
  'maintenance',
  'amenity',
  'other',
  'call_waiter',
  'bill_request',
])

const TABLE_CALL_KINDS = new Set<VenueRequestKind>(['call_waiter', 'bill_request'])

@Injectable()
export class RequestsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
    @Inject(EventsService) private readonly events: EventsService,
  ) {}

  async createPublic(input: {
    slug: string
    servicePointId: string
    idempotencyKey: string
    body: string
    kind?: string
    department?: string | null
  }) {
    const key = input.idempotencyKey.trim()
    if (!key || key.length < 8 || key.length > 128) {
      throw new BadRequestException('invalid_idempotency_key')
    }
    const kind = (input.kind ?? 'other') as VenueRequestKind
    if (!KINDS.has(kind)) throw new BadRequestException('invalid_kind')

    const defaultBody =
      kind === 'call_waiter' ? 'Garson çağır' : kind === 'bill_request' ? 'Hesap iste' : ''
    const body = ((input.body ?? '').trim() || defaultBody).trim()
    if (body.length < 2 || body.length > 2000) {
      throw new BadRequestException('invalid_body')
    }

    const venue = await this.prisma.venue.findUnique({
      where: { slug: input.slug },
      include: { plan: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    this.assertCreateEntitled(venue.plan.plan, venue.vertical, kind)

    const sp = await this.prisma.servicePoint.findFirst({
      where: { id: input.servicePointId, venueId: venue.id, active: true },
    })
    if (!sp) throw new BadRequestException('invalid_service_point')
    if (TABLE_CALL_KINDS.has(kind) && sp.kind !== 'table' && sp.kind !== 'counter') {
      throw new BadRequestException('table_call_requires_table')
    }

    const existing = await this.prisma.venueRequest.findUnique({
      where: {
        venueId_idempotencyKey: { venueId: venue.id, idempotencyKey: key },
      },
    })
    if (existing) return { request: existing, replayed: true }

    try {
      const request = await this.prisma.venueRequest.create({
        data: {
          venueId: venue.id,
          servicePointId: sp.id,
          idempotencyKey: key,
          body,
          kind,
          department: input.department?.trim() || null,
          status: 'OPEN',
          version: 1,
        },
      })
      await this.events.append({
        venueId: venue.id,
        type: VENUE_EVENTS.REQUEST_CREATED,
        servicePointId: sp.id,
        aggregateType: 'request',
        aggregateId: request.id,
        payload: { status: request.status, kind: request.kind },
      })
      return { request, replayed: false }
    } catch {
      const again = await this.prisma.venueRequest.findUnique({
        where: {
          venueId_idempotencyKey: { venueId: venue.id, idempotencyKey: key },
        },
      })
      if (again) return { request: again, replayed: true }
      throw new ConflictException('create_conflict')
    }
  }

  async listQueue(venueId: string, organizationId: string) {
    await this.assertStaffQueue(venueId, organizationId)
    const items = await this.prisma.venueRequest.findMany({
      where: {
        venueId,
        status: { in: ['OPEN', 'IN_PROGRESS'] },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: {
        servicePoint: { select: { id: true, label: true, kind: true } },
      },
    })
    return { items }
  }

  async transition(input: {
    venueId: string
    organizationId: string
    requestId: string
    to: string
    expectedVersion: number
  }) {
    await this.assertStaffQueue(input.venueId, input.organizationId)
    const to = input.to as RequestStatus
    if (!['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'].includes(to)) {
      throw new BadRequestException('invalid_status')
    }

    const row = await this.prisma.venueRequest.findFirst({
      where: { id: input.requestId, venueId: input.venueId },
    })
    if (!row) throw new NotFoundException('request_not_found')
    if (row.version !== input.expectedVersion) {
      throw new ConflictException('version_conflict')
    }
    if (!canTransitionRequest(row.status as RequestStatus, to)) {
      throw new BadRequestException('invalid_transition')
    }

    const updated = await this.prisma.venueRequest.updateMany({
      where: {
        id: row.id,
        venueId: input.venueId,
        version: input.expectedVersion,
        status: row.status,
      },
      data: {
        status: to as VenueRequestStatus,
        version: { increment: 1 },
      },
    })
    if (updated.count !== 1) throw new ConflictException('version_conflict')

    const fresh = await this.prisma.venueRequest.findUniqueOrThrow({
      where: { id: row.id },
      include: {
        servicePoint: { select: { id: true, label: true, kind: true } },
      },
    })
    await this.events.append({
      venueId: input.venueId,
      type: VENUE_EVENTS.REQUEST_STATUS_CHANGED,
      servicePointId: fresh.servicePointId,
      aggregateType: 'request',
      aggregateId: fresh.id,
      payload: {
        from: row.status,
        to: fresh.status,
        kind: fresh.kind,
        version: fresh.version,
      },
    })
    return fresh
  }

  private assertCreateEntitled(
    plan: 'standart' | 'plus' | 'premium',
    vertical: 'cafe' | 'hotel',
    kind: VenueRequestKind,
  ) {
    if (kind === 'call_waiter') {
      if (!this.entitlements.assert(plan, vertical, 'call_waiter')) {
        throw new ForbiddenException('feature_not_entitled')
      }
      return
    }
    if (kind === 'bill_request') {
      if (!this.entitlements.assert(plan, vertical, 'bill_request')) {
        throw new ForbiddenException('feature_not_entitled')
      }
      return
    }
    if (!this.entitlements.assert(plan, vertical, 'room_requests')) {
      throw new ForbiddenException('feature_not_entitled')
    }
  }

  private async assertStaffQueue(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    const ok =
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'room_requests') ||
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'request_queue') ||
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'call_waiter') ||
      this.entitlements.assert(venue.plan.plan, venue.vertical, 'bill_request')
    if (!ok) throw new ForbiddenException('feature_not_entitled')
    return venue
  }
}
