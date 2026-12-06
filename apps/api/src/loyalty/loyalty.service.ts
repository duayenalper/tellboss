import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { newOpaqueToken } from '../identity/crypto'
import type { MailTransport } from '../feedback/mail'
import { MAIL_TRANSPORT } from '../feedback/notify.service'
import { PrismaService } from '../prisma/prisma.service'
import { SlidingWindowRateLimiter } from '../feedback/rate-limit'
import {
  generateOtpCode,
  hashOtpCode,
  hashToken,
  isValidEmail,
  normalizeEmail,
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MS,
  SESSION_TTL_MS,
} from './otp'

/** 5 OTP requests / email+venue / 15 minutes */
const REQUEST_LIMIT = 5
const REQUEST_WINDOW_MS = 15 * 60 * 1000

@Injectable()
export class LoyaltyService {
  private readonly requestLimiter = new SlidingWindowRateLimiter(
    REQUEST_LIMIT,
    REQUEST_WINDOW_MS,
  )

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EntitlementsService) private readonly entitlements: EntitlementsService,
    @Inject(MAIL_TRANSPORT) private readonly mail: MailTransport,
  ) {}

  async requestOtp(slug: string, emailRaw: string, clientIp?: string | null) {
    const venue = await this.loadLoyaltyVenue(slug)
    const email = normalizeEmail(emailRaw)
    if (!isValidEmail(email)) throw new BadRequestException('invalid_email')

    const rateKey = `${venue.id}:${email}:${clientIp ?? 'unknown'}`
    if (!this.requestLimiter.allow(rateKey)) {
      throw new HttpException('otp_rate_limited', HttpStatus.TOO_MANY_REQUESTS)
    }

    const code = generateOtpCode()
    const codeHash = hashOtpCode(code, venue.id, email)
    const expiresAt = new Date(Date.now() + OTP_TTL_MS)

    await this.prisma.guestOtpChallenge.create({
      data: {
        venueId: venue.id,
        email,
        codeHash,
        expiresAt,
      },
    })

    await this.mail.send({
      to: email,
      subject: `[TellBoss] Doğrulama kodu — ${venue.name}`,
      text: [
        `${venue.name} sadakat girişi için kodunuz: ${code}`,
        '',
        'Kod 10 dakika geçerlidir. Sipariş/istek için giriş zorunlu değildir.',
        'Bu kodu kimseyle paylaşmayın.',
      ].join('\n'),
    })

    return { ok: true as const, expiresAt }
  }

  async verifyOtp(slug: string, emailRaw: string, codeRaw: string) {
    const venue = await this.loadLoyaltyVenue(slug)
    const email = normalizeEmail(emailRaw)
    if (!isValidEmail(email)) throw new BadRequestException('invalid_email')
    const code = (codeRaw ?? '').trim()
    if (!/^\d{6}$/.test(code)) throw new BadRequestException('invalid_code')

    const challenge = await this.prisma.guestOtpChallenge.findFirst({
      where: { venueId: venue.id, email, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    })
    if (!challenge) throw new BadRequestException('otp_not_found')
    if (challenge.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('otp_expired')
    }
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      throw new HttpException('otp_locked', HttpStatus.TOO_MANY_REQUESTS)
    }

    const expected = hashOtpCode(code, venue.id, email)
    if (expected !== challenge.codeHash) {
      await this.prisma.guestOtpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      })
      throw new UnauthorizedException('otp_invalid')
    }

    await this.prisma.guestOtpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: new Date() },
    })

    const account = await this.prisma.guestAccount.upsert({
      where: { venueId_email: { venueId: venue.id, email } },
      create: { venueId: venue.id, email, verifiedAt: new Date() },
      update: { verifiedAt: new Date() },
    })

    const token = newOpaqueToken()
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
    await this.prisma.guestAccountSession.create({
      data: {
        guestAccountId: account.id,
        tokenHash: hashToken(token),
        expiresAt,
      },
    })

    return {
      ok: true as const,
      token,
      expiresAt,
      account: { id: account.id, email: account.email, venueId: venue.id },
    }
  }

  async me(slug: string, token?: string | null) {
    const venue = await this.loadLoyaltyVenue(slug)
    if (!token) return { authenticated: false as const, venueId: venue.id }
    const session = await this.resolveSession(token)
    if (!session || session.guestAccount.venueId !== venue.id) {
      return { authenticated: false as const, venueId: venue.id }
    }
    return {
      authenticated: true as const,
      venueId: venue.id,
      account: {
        id: session.guestAccount.id,
        email: session.guestAccount.email,
      },
    }
  }

  async logout(token?: string | null) {
    if (!token) return { ok: true as const }
    const tokenHash = hashToken(token)
    await this.prisma.guestAccountSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    return { ok: true as const }
  }

  private async resolveSession(token: string) {
    const row = await this.prisma.guestAccountSession.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { guestAccount: true },
    })
    if (!row || row.revokedAt) return null
    if (row.expiresAt.getTime() < Date.now()) return null
    return row
  }

  private async loadLoyaltyVenue(slug: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { slug },
      include: { plan: true },
    })
    if (!venue || venue.operationalStatus === 'suspended') {
      throw new NotFoundException('venue_not_found')
    }
    if (!venue.plan) throw new ForbiddenException('plan_missing')
    if (!this.entitlements.assert(venue.plan.plan, venue.vertical, 'loyalty')) {
      throw new ForbiddenException('feature_not_entitled')
    }
    return venue
  }
}
