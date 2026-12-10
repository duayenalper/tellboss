import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import type { FeatureFlag } from '@tellboss/domain'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PremiumService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
  ) {}

  async getPublicProfile(slug: string, servicePointId?: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { slug },
      include: { plan: true, season: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new NotFoundException('plan_missing')

    const features = this.entitlements.forVenue(venue.plan.plan, venue.vertical)
    const branding = features.has('full_branding')
      ? {
          tagline: venue.brandTagline,
          accent: venue.brandAccent,
          logoUrl: venue.brandLogoUrl,
        }
      : null

    const season =
      features.has('season_menu') && venue.season?.active
        ? { name: venue.season.name }
        : null

    let tableLabel: string | null = null
    if (servicePointId && (features.has('ordering') || features.has('room_requests') || features.has('table_labels'))) {
      const sp = await this.prisma.servicePoint.findFirst({
        where: { id: servicePointId, venueId: venue.id, active: true },
      })
      if (sp) tableLabel = (features.has('table_labels') ? sp.guestLabel?.trim() : null) || sp.label
    }

    return {
      slug: venue.slug,
      name: venue.name,
      locale: venue.locale,
      i18n: features.has('i18n'),
      branding,
      season,
      tableLabel,
      features: [...features].sort(),
    }
  }

  async getStaffBranding(venueId: string, organizationId: string) {
    const venue = await this.assertFeature(venueId, organizationId, 'full_branding')
    return {
      name: venue.name,
      features: [...this.entitlements.forVenue(venue.plan!.plan, venue.vertical)].sort(),
      brandTagline: venue.brandTagline,
      brandAccent: venue.brandAccent,
      brandLogoUrl: venue.brandLogoUrl,
      locale: venue.locale,
    }
  }

  async updateBranding(
    venueId: string,
    organizationId: string,
    input: {
      brandTagline?: string | null
      brandAccent?: string | null
      brandLogoUrl?: string | null
      locale?: string
    },
  ) {
    await this.assertFeature(venueId, organizationId, 'full_branding')
    const accent = input.brandAccent?.trim() || null
    if (accent && !/^#[0-9A-Fa-f]{6}$/.test(accent)) {
      throw new BadRequestException('invalid_accent')
    }
    const locale = input.locale?.trim() || undefined
    if (locale && !['tr-TR', 'en-US'].includes(locale)) {
      throw new BadRequestException('invalid_locale')
    }
    const logo = input.brandLogoUrl?.trim() || null
    if (logo) {
      try {
        const url = new URL(logo)
        if (url.protocol !== 'https:' || url.username || url.password || logo.length > 2048) throw new Error()
      } catch { throw new BadRequestException('invalid_logo_url') }
    }
    const tagline = input.brandTagline?.trim() || null
    if (tagline && tagline.length > 120) throw new BadRequestException('invalid_tagline')
    const updated = await this.prisma.venue.update({
      where: { id: venueId },
      data: {
        ...(input.brandTagline !== undefined ? { brandTagline: tagline } : {}),
        ...(input.brandAccent !== undefined ? { brandAccent: accent } : {}),
        ...(input.brandLogoUrl !== undefined ? { brandLogoUrl: logo } : {}),
        ...(locale ? { locale } : {}),
      },
    })
    return {
      brandTagline: updated.brandTagline,
      brandAccent: updated.brandAccent,
      brandLogoUrl: updated.brandLogoUrl,
      locale: updated.locale,
    }
  }

  async getSeason(venueId: string, organizationId: string) {
    await this.assertFeature(venueId, organizationId, 'season_menu')
    const season = await this.prisma.venueSeason.findUnique({ where: { venueId } })
    return { season }
  }

  async upsertSeason(
    venueId: string,
    organizationId: string,
    input: { name: string; active?: boolean },
  ) {
    await this.assertFeature(venueId, organizationId, 'season_menu')
    const name = (input.name ?? '').trim()
    if (name.length < 2 || name.length > 80) throw new BadRequestException('invalid_name')
    const season = await this.prisma.venueSeason.upsert({
      where: { venueId },
      create: { venueId, name, active: input.active !== false },
      update: { name, active: input.active !== false },
    })
    return { season }
  }

  async listTableLabels(venueId: string, organizationId: string) {
    await this.assertFeature(venueId, organizationId, 'table_labels')
    const items = await this.prisma.servicePoint.findMany({
      where: { venueId, active: true },
      orderBy: { label: 'asc' },
      select: { id: true, kind: true, label: true, guestLabel: true },
    })
    return { items }
  }

  async setTableGuestLabel(
    venueId: string,
    organizationId: string,
    servicePointId: string,
    guestLabel: string | null,
  ) {
    await this.assertFeature(venueId, organizationId, 'table_labels')
    const label = guestLabel?.trim() || null
    if (label && label.length > 40) throw new BadRequestException('invalid_guest_label')
    const updated = await this.prisma.servicePoint.updateMany({
      where: { id: servicePointId, venueId },
      data: { guestLabel: label },
    })
    if (updated.count !== 1) throw new NotFoundException('service_point_not_found')
    return this.prisma.servicePoint.findUniqueOrThrow({
      where: { id: servicePointId },
      select: { id: true, kind: true, label: true, guestLabel: true },
    })
  }

  private async assertFeature(
    venueId: string,
    organizationId: string,
    feature: FeatureFlag,
  ) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
      include: { plan: true },
    })
    if (!venue) throw new NotFoundException('venue_not_found')
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, feature)) {
      throw new ForbiddenException('feature_not_entitled')
    }
    return venue
  }
}
