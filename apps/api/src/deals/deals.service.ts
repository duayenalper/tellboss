import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PrismaService } from '../prisma/prisma.service'

export type UpsertDealInput = {
  title: string
  titleEn?: string | null
  body?: string
  bodyEn?: string | null
  active?: boolean
  startsAt?: string | null
  endsAt?: string | null
}

@Injectable()
export class DealsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
  ) {}

  async getStaff(venueId: string, organizationId: string) {
    await this.assertDeal(venueId, organizationId)
    const deal = await this.prisma.venueDeal.findUnique({ where: { venueId } })
    return { deal }
  }

  async upsertStaff(venueId: string, organizationId: string, input: UpsertDealInput) {
    await this.assertDeal(venueId, organizationId)
    const title = (input.title ?? '').trim()
    if (title.length < 2 || title.length > 120) {
      throw new BadRequestException('invalid_title')
    }
    const body = (input.body ?? '').trim()
    if (body.length > 500) throw new BadRequestException('invalid_body')
    const titleEn = input.titleEn === undefined ? undefined : input.titleEn?.trim() || null
    const bodyEn = input.bodyEn === undefined ? undefined : input.bodyEn?.trim() || null
    if ((titleEn?.length ?? 0) > 120 || (bodyEn?.length ?? 0) > 500) throw new BadRequestException('invalid_translation')

    const startsAt = this.parseOptionalDate(input.startsAt)
    const endsAt = this.parseOptionalDate(input.endsAt)
    if (startsAt && endsAt && endsAt.getTime() < startsAt.getTime()) {
      throw new BadRequestException('invalid_window')
    }

    const deal = await this.prisma.venueDeal.upsert({
      where: { venueId },
      create: {
        venueId,
        title,
        titleEn,
        body,
        bodyEn,
        active: input.active !== false,
        startsAt,
        endsAt,
      },
      update: {
        title,
        titleEn,
        body,
        bodyEn,
        active: input.active !== false,
        startsAt,
        endsAt,
      },
    })
    return { deal }
  }

  /** Public guest vitrine — only live deals. */
  async getPublic(slug: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { slug },
      include: { plan: true, deal: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) return { deal: null }
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, 'deal')) {
      return { deal: null }
    }
    const deal = venue.deal
    if (!deal || !this.isLive(deal)) return { deal: null }
    return {
      deal: {
        title: deal.title,
        titleEn: deal.titleEn,
        body: deal.body,
        bodyEn: deal.bodyEn,
        startsAt: deal.startsAt,
        endsAt: deal.endsAt,
      },
    }
  }

  isLive(deal: {
    active: boolean
    startsAt: Date | null
    endsAt: Date | null
  }) {
    if (!deal.active) return false
    const now = Date.now()
    if (deal.startsAt && deal.startsAt.getTime() > now) return false
    if (deal.endsAt && deal.endsAt.getTime() < now) return false
    return true
  }

  private parseOptionalDate(value: string | null | undefined): Date | null {
    if (value == null || value === '') return null
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) throw new BadRequestException('invalid_date')
    return d
  }

  private async assertDeal(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, 'deal')) {
      throw new ForbiddenException('feature_not_entitled')
    }
    return venue
  }
}
