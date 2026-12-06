import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import { StaffRole } from '@prisma/client'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { AuthService } from './auth.service'
import { SESSION_COOKIE, SessionGuard } from './session.guard'

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const AcceptInviteSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(10),
  name: z.string().optional(),
})

const CreateInviteSchema = z.object({
  email: z.string().email(),
  organizationId: z.string().min(1),
  venueId: z.string().optional(),
  role: z.nativeEnum(StaffRole),
})

@Controller()
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('v1/auth/login')
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const input = LoginSchema.parse(body)
    const session = await this.auth.login(input.email, input.password)
    this.setCookie(res, session.token, session.expiresAt)
    return { ok: true, expiresAt: session.expiresAt }
  }

  @Post('v1/auth/logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[SESSION_COOKIE]
    await this.auth.revokeSession(token)
    res.clearCookie(SESSION_COOKIE, { path: '/' })
    return { ok: true }
  }

  @Post('v1/auth/accept-invite')
  async acceptInvite(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const input = AcceptInviteSchema.parse(body)
    const session = await this.auth.acceptInvite(input)
    this.setCookie(res, session.token, session.expiresAt)
    return { ok: true, expiresAt: session.expiresAt }
  }

  @Get('v1/me')
  @UseGuards(SessionGuard)
  me(
    @Req()
    req: Request & {
      staffSession?: {
        staffUser: {
          id: string
          email: string
          name: string | null
          memberships: Array<{ role: StaffRole; organizationId: string }>
        }
      }
    },
  ) {
    const user = req.staffSession!.staffUser
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      memberships: user.memberships,
    }
  }

  @Post('v1/staff/invites')
  @UseGuards(SessionGuard)
  async createInvite(
    @Body() body: unknown,
    @Req()
    req: Request & {
      staffSession?: {
        staffUser: { memberships: Array<{ role: StaffRole; organizationId: string }> }
      }
    },
  ) {
    const input = CreateInviteSchema.parse(body)
    const allowed = req.staffSession!.staffUser.memberships.some(
      (m) =>
        m.organizationId === input.organizationId &&
        (m.role === 'owner' || m.role === 'platform_admin' || m.role === 'manager'),
    )
    if (!allowed) throw new ForbiddenException('invite_forbidden')
    return this.auth.createInvite(input)
  }

  private setCookie(res: Response, token: string, expiresAt: Date) {
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
      path: '/',
    })
  }
}
