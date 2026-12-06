import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { isVenueEventType, VENUE_EVENTS, type VenueEventType } from '@tellboss/domain'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class EventsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async append(input: {
    venueId: string
    type: VenueEventType
    servicePointId?: string | null
    aggregateType?: string | null
    aggregateId?: string | null
    payload?: Record<string, unknown>
  }) {
    if (!isVenueEventType(input.type)) throw new BadRequestException('invalid_event_type')
    return this.prisma.venueEvent.create({
      data: {
        venueId: input.venueId,
        type: input.type,
        servicePointId: input.servicePointId ?? null,
        aggregateType: input.aggregateType ?? null,
        aggregateId: input.aggregateId ?? null,
        payload: (input.payload ?? {}) as Prisma.InputJsonValue,
      },
    })
  }

  async recordVisit(slug: string, servicePointId?: string | null) {
    const venue = await this.prisma.venue.findUnique({ where: { slug } })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    let spId: string | null = null
    if (servicePointId) {
      const sp = await this.prisma.servicePoint.findFirst({
        where: { id: servicePointId, venueId: venue.id, active: true },
      })
      if (!sp) throw new BadRequestException('invalid_service_point')
      spId = sp.id
    }
    const event = await this.append({
      venueId: venue.id,
      type: VENUE_EVENTS.VISIT_OPENED,
      servicePointId: spId,
      aggregateType: 'visit',
      payload: { slug, source: 'guest_pwa' },
    })
    return { ok: true as const, eventId: event.id, type: event.type }
  }

  async listForVenue(venueId: string, organizationId: string, limit = 50) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    const take = Math.min(Math.max(limit, 1), 100)
    const items = await this.prisma.venueEvent.findMany({
      where: { venueId },
      orderBy: { createdAt: 'desc' },
      take,
    })
    return { items }
  }
}
