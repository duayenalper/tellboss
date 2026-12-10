import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { normalizeMenu, parseMenuJson, validateMenu } from '@tellboss/menu-core'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PrismaService } from '../prisma/prisma.service'
import { PublishingService } from '../publishing/publishing.service'

@Injectable()
export class CatalogService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
    @Inject(PublishingService) private readonly publishing: PublishingService,
  ) {}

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

  /** Published menu rows for sold_out operator board. */
  async listPublishedItems(venueId: string, organizationId: string) {
    await this.assertSoldOut(venueId, organizationId)
    const version = await this.prisma.menuVersion.findFirst({
      where: { venueId, status: 'published' },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    })
    if (!version) throw new NotFoundException('published_menu_not_found')
    return {
      menuVersionId: version.id,
      revision: version.revision,
      items: version.items.map((item) => ({
        id: item.id,
        category: item.category,
        subcategory: item.subcategory,
        name: item.name,
        available: item.available,
        priceMinor: item.priceMinor,
      })),
    }
  }

  async setItemAvailable(
    venueId: string,
    organizationId: string,
    itemId: string,
    available: boolean,
  ) {
    await this.assertSoldOut(venueId, organizationId)
    if (typeof available !== 'boolean') {
      throw new BadRequestException('available_required')
    }

    const version = await this.prisma.menuVersion.findFirst({
      where: { venueId, status: 'published' },
    })
    if (!version) throw new NotFoundException('published_menu_not_found')

    const updated = await this.prisma.menuItemRow.updateMany({
      where: { id: itemId, menuVersionId: version.id },
      data: { available },
    })
    if (updated.count !== 1) throw new NotFoundException('item_not_found')

    const item = await this.prisma.menuItemRow.findUniqueOrThrow({ where: { id: itemId } })
    const snapshot = await this.publishing.rewritePublishedFromRows(venueId, organizationId)
    return { item, snapshot }
  }

  private async assertSoldOut(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, 'sold_out')) {
      throw new ForbiddenException('feature_not_entitled')
    }
    return venue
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
            categoryEn: item.categoryEn,
            subcategory: item.subcategory,
            subcategoryEn: item.subcategoryEn,
            name: item.name,
            nameEn: item.nameEn,
            description: item.description,
            descriptionEn: item.descriptionEn,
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
