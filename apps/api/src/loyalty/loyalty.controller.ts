import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  Res,
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { LoyaltyService } from './loyalty.service'
import { GUEST_COOKIE } from './otp'

const EmailSchema = z.object({
  email: z.string().min(3).max(320),
})

const VerifySchema = z.object({
  email: z.string().min(3).max(320),
  code: z.string().min(4).max(12),
})

@Controller('v1/public/venues/:slug/loyalty')
export class LoyaltyController {
  constructor(@Inject(LoyaltyService) private readonly loyalty: LoyaltyService) {}

  @Post('otp/request')
  async request(
    @Param('slug') slug: string,
    @Body() body: unknown,
    @Req() req: Request,
  ) {
    const input = EmailSchema.parse(body)
    const ip = clientIp(req)
    return this.loyalty.requestOtp(slug, input.email, ip)
  }

  @Post('otp/verify')
  async verify(
    @Param('slug') slug: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const input = VerifySchema.parse(body)
    const result = await this.loyalty.verifyOtp(slug, input.email, input.code)
    res.cookie(GUEST_COOKIE, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      expires: result.expiresAt,
      path: '/',
    })
    return {
      ok: true,
      expiresAt: result.expiresAt,
      account: result.account,
    }
  }

  @Get('me')
  async me(@Param('slug') slug: string, @Req() req: Request) {
    return this.loyalty.me(slug, guestToken(req))
  }

  @Post('check-in')
  async checkIn(@Param('slug') slug: string, @Req() req: Request) {
    return this.loyalty.checkIn(slug, guestToken(req))
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.loyalty.logout(guestToken(req))
    res.clearCookie(GUEST_COOKIE, { path: '/' })
    return { ok: true }
  }
}

function guestToken(req: Request): string | undefined {
  const header = req.headers['x-guest-token']
  const fromHeader = Array.isArray(header) ? header[0] : header
  return req.cookies?.[GUEST_COOKIE] ?? fromHeader
}

function clientIp(req: Request): string | null {
  const xf = req.headers['x-forwarded-for']
  if (typeof xf === 'string' && xf.length > 0) return xf.split(',')[0]!.trim()
  return req.ip ?? null
}
