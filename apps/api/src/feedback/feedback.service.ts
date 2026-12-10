import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { createHash } from 'node:crypto'
import type { StaffRole } from '@prisma/client'
import { feedbackQuery, type FeedbackFilters } from './feedback-filters'
import { VENUE_EVENTS } from '@tellboss/domain'
import { PrismaService } from '../prisma/prisma.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { EventsService } from '../events/events.service'
import { FeedbackNotifyService } from './notify.service'
import { SlidingWindowRateLimiter } from './rate-limit'

const BODY_MAX = 2000
const BODY_MIN = 3
/** 8 feedbacks / IP / venue / 10 minutes */
const RATE_LIMIT = 8
const RATE_WINDOW_MS = 10 * 60 * 1000

export type SubmitFeedbackInput = {
  slug: string
  body: string
  rating?: number | null
  contactEmail?: string | null
  servicePointId?: string | null
  /** Honeypot — must be empty */
  website?: string | null
  clientIp?: string | null
  userAgent?: string | null
}

@Injectable()
export class FeedbackService {
  private readonly log = new Logger(FeedbackService.name)
  private readonly limiter = new SlidingWindowRateLimiter(RATE_LIMIT, RATE_WINDOW_MS)

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
    @Inject(FeedbackNotifyService) private readonly notify: FeedbackNotifyService,
    @Inject(EventsService) private readonly events: EventsService,
  ) {}

  async submitPublic(input: SubmitFeedbackInput) {
    if (input.website && input.website.trim() !== '') {
      // Silent success for bots
      return { ok: true, id: 'ignored' }
    }

    const body = (input.body ?? '').trim()
    if (body.length < BODY_MIN || body.length > BODY_MAX) {
      throw new BadRequestException('invalid_body')
    }

    let rating: number | null = null
    if (input.rating != null) {
      const n = Number(input.rating)
      if (!Number.isInteger(n) || n < 1 || n > 5) {
        throw new BadRequestException('invalid_rating')
      }
      rating = n
    }

    const contactEmail = input.contactEmail?.trim() || null
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      throw new BadRequestException('invalid_email')
    }

    const venue = await this.prisma.venue.findUnique({
      where: { slug: input.slug },
      include: { plan: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, 'email_feedback')) {
      throw new ForbiddenException('feature_not_entitled')
    }

    if (input.servicePointId) {
      const sp = await this.prisma.servicePoint.findFirst({
        where: { id: input.servicePointId, venueId: venue.id, active: true },
      })
      if (!sp) throw new BadRequestException('invalid_service_point')
    }

    const ipHash = hashIp(input.clientIp)
    const rateKey = `${venue.id}:${ipHash ?? 'anon'}`
    if (!this.limiter.allow(rateKey)) {
      throw new HttpException('rate_limited', HttpStatus.TOO_MANY_REQUESTS)
    }

    const row = await this.prisma.feedbackMessage.create({
      data: {
        venueId: venue.id,
        servicePointId: input.servicePointId || null,
        rating,
        body,
        contactEmail,
        clientIpHash: ipHash,
        userAgent: input.userAgent?.slice(0, 300) || null,
        status: 'received',
      },
    })

    await this.events.append({
      venueId: venue.id,
      type: VENUE_EVENTS.FEEDBACK_RECEIVED,
      servicePointId: row.servicePointId,
      aggregateType: 'feedback',
      aggregateId: row.id,
      payload: { rating: row.rating, status: row.status },
    })

    // Best-effort inline notify; worker drain recovers leftovers.
    try {
      await this.notify.notifyOne(row.id)
    } catch (err) {
      this.log.warn(
        `inline_notify_deferred id=${row.id} err=${err instanceof Error ? err.message : String(err)}`,
      )
    }

    const fresh = await this.prisma.feedbackMessage.findUnique({
      where: { id: row.id },
      select: { id: true, status: true },
    })
    return { ok: true, id: row.id, status: fresh?.status ?? 'received' }
  }

  async resolveStaffAccess(venueId: string, memberships: Array<{ organizationId: string; venueId: string | null; role: StaffRole }>) {
    const eligible = memberships.filter(m => (m.venueId === venueId || m.venueId === null) &&
      ['owner', 'manager', 'platform_admin'].includes(m.role))
    const venue = await this.prisma.venue.findFirst({ where: { id: venueId, organizationId: { in: eligible.map(m => m.organizationId) } } })
    if (!venue) throw new ForbiddenException('feedback_access_required')
    return venue.organizationId
  }

  async listForVenue(venueId: string, organizationId: string, filters: FeedbackFilters = {}) {
    const venue = await this.prisma.venue.findFirst({ where: { id: venueId, organizationId } })
    if (!venue) throw new NotFoundException('venue_not_found')
    const query = feedbackQuery(filters, venue.timezone)
    const where = { venueId, ...query.where }
    const [items, totals] = await this.prisma.$transaction([
      this.prisma.feedbackMessage.findMany({
        where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: query.take, skip: query.skip,
        select: { id: true, rating: true, body: true, contactEmail: true, servicePointId: true, status: true, createdAt: true },
      }),
      this.prisma.feedbackMessage.aggregate({ where, _count: { _all: true, rating: true }, _avg: { rating: true } }),
    ])
    // Legacy schema stores the optional SP id without a relation. Resolve only
    // service points belonging to this venue; preserve historical missing labels.
    const pointIds = items.flatMap(row => row.servicePointId ? [row.servicePointId] : [])
    const points = await this.prisma.servicePoint.findMany({ where: { venueId, id: { in: pointIds } }, select: { id: true, label: true, guestLabel: true, kind: true } })
    const byId = new Map(points.map(point => [point.id, point]))
    return {
      venue: { name: venue.name, timezone: venue.timezone },
      items: items.map(row => ({ ...row, servicePoint: row.servicePointId ? byId.get(row.servicePointId) ?? null : null })),
      summary: { total: totals._count._all, rated: totals._count.rating, averageRating: totals._avg.rating },
      pagination: { skip: query.skip, take: query.take, total: totals._count._all },
    }
  }

  /** test helper */
  resetRateLimit() {
    this.limiter.reset()
  }
}

export function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null
  return createHash('sha256').update(ip).digest('hex').slice(0, 32)
}
