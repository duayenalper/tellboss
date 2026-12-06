import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import type { ServicePointKind } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

const KINDS = new Set<ServicePointKind>(['table', 'counter', 'room'])

@Injectable()
export class ServicePointsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(venueId: string, organizationId: string) {
    await this.assertVenue(venueId, organizationId)
    return this.prisma.servicePoint.findMany({
      where: { venueId },
      orderBy: [{ kind: 'asc' }, { label: 'asc' }],
    })
  }

  /** Opaque cuid id is the QR payload — never sequential table numbers in URL. */
  async create(
    venueId: string,
    organizationId: string,
    input: { kind: string; label: string },
  ) {
    await this.assertVenue(venueId, organizationId)
    if (!KINDS.has(input.kind as ServicePointKind)) {
      throw new BadRequestException('invalid_service_point_kind')
    }
    const label = input.label.trim()
    if (!label) throw new BadRequestException('label_required')

    return this.prisma.servicePoint.create({
      data: {
        venueId,
        kind: input.kind as ServicePointKind,
        label,
      },
    })
  }

  /** Guest URL fragment: /m/:slug?sp=:opaqueId */
  guestPath(slug: string, servicePointId: string) {
    return `/m/${encodeURIComponent(slug)}?sp=${encodeURIComponent(servicePointId)}`
  }

  private async assertVenue(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    return venue
  }
}
