import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { canTransitionRequest, VENUE_EVENTS, type RequestStatus } from '@tellboss/domain'
import type { StaffRole, VenueRequestKind, VenueRequestStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { DEPARTMENTS, departmentForKind, departmentsForRoles, kindsForDepartments, type RequestDepartment } from './departments'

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
    if (existing) return { request: { ...existing, department: departmentForKind(existing.kind) }, replayed: true }

    try {
      const request = await this.prisma.venueRequest.create({
        data: {
          venueId: venue.id,
          servicePointId: sp.id,
          idempotencyKey: key,
          body,
          kind,
          department: departmentForKind(kind),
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
        payload: { status: request.status, kind: request.kind, department: request.department },
      })
      return { request, replayed: false }
    } catch {
      const again = await this.prisma.venueRequest.findUnique({
        where: {
          venueId_idempotencyKey: { venueId: venue.id, idempotencyKey: key },
        },
      })
      if (again) return { request: { ...again, department: departmentForKind(again.kind) }, replayed: true }
      throw new ConflictException('create_conflict')
    }
  }

  async resolveStaffAccess(venueId: string, memberships: Array<{ organizationId: string; venueId: string | null; role: StaffRole }>) {
    const eligible = memberships.filter(m => m.venueId === venueId || m.venueId === null)
    const venue = await this.prisma.venue.findFirst({ where: { id: venueId, organizationId: { in: eligible.map(m => m.organizationId) } } })
    if (!venue) throw new UnauthorizedException('no_membership')
    return { organizationId: venue.organizationId, roles: eligible.filter(m => m.organizationId === venue.organizationId).map(m => m.role) }
  }

  async listQueue(venueId: string, organizationId: string, options: {
    roles?: StaffRole[]; department?: string; includeResolved?: boolean
  } = {}) {
    const venue = await this.assertStaffQueue(venueId, organizationId)
    const allowed = options.roles ? departmentsForRoles(options.roles) : [...DEPARTMENTS]
    const departments = allowed.filter(d => venue.vertical === 'hotel' ? d !== 'SERVICE' : d === 'SERVICE')
    if (options.department && !departments.includes(options.department as RequestDepartment)) throw new ForbiddenException('department_forbidden')
    const selected = options.department ? [options.department as RequestDepartment] : departments
    const kind = { in: kindsForDepartments(selected) }
    const statuses: VenueRequestStatus[] = options.includeResolved ? ['OPEN', 'IN_PROGRESS', 'RESOLVED'] : ['OPEN', 'IN_PROGRESS']
    const groups = await Promise.all(statuses.map(status => this.prisma.venueRequest.findMany({
      where: { venueId, kind, status },
      orderBy: { createdAt: status === 'RESOLVED' ? 'desc' : 'asc' },
      take: 100,
      include: { servicePoint: { select: { id: true, label: true, kind: true } } },
    })))
    // Older rows may have no department or a legacy label. Derive their effective
    // department from kind without rewriting historical records.
    const counts = await this.prisma.venueRequest.groupBy({ by: ['status'], where: { venueId, kind, status: { in: statuses } }, _count: { _all: true } })
    return {
      items: groups.flat().map(row => ({ ...row, department: departmentForKind(row.kind) })),
      departments,
      counts: Object.fromEntries(counts.map(row => [row.status, row._count._all])),
    }
  }

  async transition(input: {
    venueId: string
    organizationId: string
    requestId: string
    to: string
    expectedVersion: number
    roles?: StaffRole[]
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
    if (input.roles && !departmentsForRoles(input.roles).includes(departmentForKind(row.kind))) {
      throw new ForbiddenException('department_forbidden')
    }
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
    return { ...fresh, department: departmentForKind(fresh.kind) }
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
