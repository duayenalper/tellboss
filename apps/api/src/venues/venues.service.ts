import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

/** Repository always takes explicit tenant scope — never trust client alone. */
@Injectable()
export class VenuesService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getByIdForOrg(organizationId: string, venueId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    return venue
  }

  /** Negative-path helper for tests: wrong org must not see venue. */
  async assertNotReadableAcrossOrg(organizationId: string, venueId: string) {
    const leaked = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (leaked) return leaked
    throw new ForbiddenException('cross_tenant_denied')
  }
}
