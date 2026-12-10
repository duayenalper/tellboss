import { Controller, Get, Inject, NotFoundException, Param } from '@nestjs/common'
import { featuresFor } from '@tellboss/domain'
import { PrismaService } from '../prisma/prisma.service'

/** Public venue capability probe for guest portal UI. */
@Controller('v1/public/venues')
export class PublicVenuesController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get(':slug/capabilities')
  async capabilities(@Param('slug') slug: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { slug },
      include: { plan: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new NotFoundException('plan_missing')
    const features = [...featuresFor(venue.plan.plan, venue.vertical)].sort()
    return {
      slug: venue.slug,
      name: venue.name,
      vertical: venue.vertical,
      plan: venue.plan.plan,
      locale: venue.locale,
      features,
    }
  }
}
