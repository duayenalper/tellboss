import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common'
import { normalizeMenu, parseMenuJson, validateMenu } from '@tellboss/menu-core'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class CatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async importDraftFromJson(venueId: string, organizationId: string, rawJson: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')

    const parsed = parseMenuJson(rawJson)
    if (!parsed.ok) {
      throw new BadRequestException({ code: parsed.error.code, message: parsed.error.message })
    }
    return this.persistDraft(venue.id, parsed.menu)
  }

  async importDraftFromObject(venueId: string, organizationId: string, data: unknown) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    const parsed = validateMenu(data)
    if (!parsed.ok) {
      throw new BadRequestException({ code: parsed.error.code, message: parsed.error.message })
    }
    return this.persistDraft(venue.id, parsed.menu)
  }

  private async persistDraft(venueId: string, menu: Parameters<typeof normalizeMenu>[0]) {
    const normalized = normalizeMenu(menu)
    const last = await this.prisma.menuVersion.findFirst({
      where: { venueId },
      orderBy: { revision: 'desc' },
    })
    const revision = (last?.revision ?? 0) + 1

    return this.prisma.menuVersion.create({
      data: {
        venueId,
        status: 'draft',
        revision,
        venueName: normalized.venueName,
        currency: normalized.currency,
        sourceJson: menu as object,
        items: {
          create: normalized.items.map((item, sortOrder) => ({
            category: item.category,
            subcategory: item.subcategory,
            name: item.name,
            description: item.description,
            priceMinor: item.priceMinor,
            available: item.available,
            sortOrder,
          })),
        },
      },
      include: { items: true },
    })
  }
}
