import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { ConsoleMailTransport } from '../feedback/mail'
import { AuthService } from '../identity/auth.service'
import { EntitlementsService } from '../entitlements/entitlements.service'
import { LoyaltyService } from './loyalty.service'
import { hashOtpCode } from './otp'

const hasDb = Boolean(process.env.DATABASE_URL)

describe.skipIf(!hasDb)('loyalty guest OTP e2e (pg)', () => {
  const prisma = new PrismaClient()
  const mail = new ConsoleMailTransport()
  const loyalty = new LoyaltyService(
    prisma as never,
    new EntitlementsService(),
    mail,
  )
  let slug = ''
  let plusSlug = ''

  beforeAll(async () => {
    await prisma.$connect()
    const auth = new AuthService(prisma as never)
    const ts = Date.now()
    slug = `loy-${ts}`
    plusSlug = `loy-plus-${ts}`
    await auth.founderBootstrap({
      orgName: 'Loyalty Org',
      venueName: 'Loyalty Cafe',
      slug,
      vertical: 'cafe',
      plan: 'premium',
      ownerEmail: `loy-${ts}@example.com`,
      ownerPassword: 'password-loy-12x',
    })
    await auth.founderBootstrap({
      orgName: 'Loyalty Plus Org',
      venueName: 'Loyalty Plus Cafe',
      slug: plusSlug,
      vertical: 'cafe',
      plan: 'plus',
      ownerEmail: `loy-plus-${ts}@example.com`,
      ownerPassword: 'password-loy-12x',
    })
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('denies OTP on plus (no loyalty flag)', async () => {
    await expect(loyalty.requestOtp(plusSlug, 'guest@example.com')).rejects.toThrow(
      /feature_not_entitled/,
    )
  })

  it('requests and verifies OTP on premium', async () => {
    mail.sent.length = 0
    const email = 'guest@example.com'
    const req = await loyalty.requestOtp(slug, email)
    expect(req.ok).toBe(true)
    expect(mail.sent).toHaveLength(1)
    const match = mail.sent[0]!.text.match(/kodunuz: (\d{6})/)
    expect(match).toBeTruthy()
    const code = match![1]!

    const venue = await prisma.venue.findUniqueOrThrow({ where: { slug } })
    const challenge = await prisma.guestOtpChallenge.findFirstOrThrow({
      where: { venueId: venue.id, email },
      orderBy: { createdAt: 'desc' },
    })
    expect(challenge.codeHash).toBe(hashOtpCode(code, venue.id, email))

    const verified = await loyalty.verifyOtp(slug, email, code)
    expect(verified.ok).toBe(true)
    expect(verified.account.email).toBe(email)
    expect(verified.account.stampsBalance).toBe(1)

    const me = await loyalty.me(slug, verified.token)
    expect(me.authenticated).toBe(true)
    if (me.authenticated) {
      expect(me.account.email).toBe(email)
      expect(me.account.stampsBalance).toBe(1)
    }

    const checkIn = await loyalty.checkIn(slug, verified.token)
    expect(checkIn.credited).toBe(true)
    expect(checkIn.account.stampsBalance).toBe(2)
    const again = await loyalty.checkIn(slug, verified.token)
    expect(again.credited).toBe(false)
    expect(again.account.stampsBalance).toBe(2)

    await loyalty.logout(verified.token)
    const after = await loyalty.me(slug, verified.token)
    expect(after.authenticated).toBe(false)
  })
})
