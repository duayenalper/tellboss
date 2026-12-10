import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { PlanId, StaffRole, Vertical } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { hashPassword, hashToken, newOpaqueToken, verifyPassword } from './crypto'

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14
const INVITE_TTL_MS = 1000 * 60 * 60 * 72

@Injectable()
export class AuthService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async createInvite(input: {
    email: string
    organizationId: string
    venueId?: string
    role: StaffRole
  }) {
    const raw = newOpaqueToken()
    const invite = await this.prisma.staffInvite.create({
      data: {
        email: input.email.toLowerCase().trim(),
        tokenHash: hashToken(raw),
        organizationId: input.organizationId,
        venueId: input.venueId,
        role: input.role,
        expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      },
    })
    return { inviteId: invite.id, token: raw, expiresAt: invite.expiresAt }
  }

  async acceptInvite(input: { token: string; password: string; name?: string }) {
    const tokenHash = hashToken(input.token)
    const invite = await this.prisma.staffInvite.findUnique({ where: { tokenHash } })
    if (!invite || invite.acceptedAt || invite.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('invite_invalid')
    }
    if (input.password.length < 10) throw new BadRequestException('password_too_short')

    const passwordHash = await hashPassword(input.password)
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.staffUser.upsert({
        where: { email: invite.email },
        create: {
          email: invite.email,
          passwordHash,
          name: input.name,
        },
        update: {
          passwordHash,
          name: input.name ?? undefined,
        },
      })
      await tx.staffMembership.create({
        data: {
          staffUserId: user.id,
          organizationId: invite.organizationId,
          venueId: invite.venueId,
          role: invite.role,
        },
      })
      await tx.staffInvite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      })
      return user
    })
    return this.createSession(result.id)
  }

  async login(email: string, password: string) {
    const user = await this.prisma.staffUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    })
    if (!user || !(await verifyPassword(user.passwordHash, password))) {
      throw new UnauthorizedException('invalid_credentials')
    }
    return this.createSession(user.id)
  }

  async createSession(staffUserId: string) {
    const raw = newOpaqueToken()
    const session = await this.prisma.session.create({
      data: {
        staffUserId,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    })
    return { token: raw, expiresAt: session.expiresAt, sessionId: session.id }
  }

  async revokeSession(rawToken: string | undefined) {
    if (!rawToken) return
    await this.prisma.session.updateMany({
      where: { tokenHash: hashToken(rawToken), revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }

  async resolveSession(rawToken: string | undefined) {
    if (!rawToken) throw new UnauthorizedException('unauthenticated')
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: {
        staffUser: {
          include: { memberships: true },
        },
      },
    })
    if (
      !session ||
      session.revokedAt ||
      session.expiresAt.getTime() < Date.now()
    ) {
      throw new UnauthorizedException('session_invalid')
    }
    return session
  }

  async founderBootstrap(input: {
    orgName: string
    venueName: string
    slug: string
    vertical: Vertical
    plan: PlanId
    ownerEmail: string
    ownerPassword: string
    ownerName?: string
  }) {
    // Venue slugs are a single URL and published snapshot path segment.
    // Reject malformed identifiers before creating any organization or venue.
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(input.slug)) {
      throw new BadRequestException('invalid_venue_slug')
    }
    const passwordHash = await hashPassword(input.ownerPassword)
    return this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({ data: { name: input.orgName } })
      const venue = await tx.venue.create({
        data: {
          organizationId: org.id,
          name: input.venueName,
          slug: input.slug,
          vertical: input.vertical,
          operationalStatus: 'live',
        },
      })
      await tx.planAssignment.create({
        data: { venueId: venue.id, plan: input.plan },
      })
      const user = await tx.staffUser.create({
        data: {
          email: input.ownerEmail.toLowerCase().trim(),
          passwordHash,
          name: input.ownerName ?? 'Owner',
        },
      })
      await tx.staffMembership.create({
        data: {
          staffUserId: user.id,
          organizationId: org.id,
          venueId: venue.id,
          role: 'owner',
        },
      })
      await tx.staffMembership.create({
        data: {
          staffUserId: user.id,
          organizationId: org.id,
          venueId: null,
          role: 'platform_admin',
        },
      })
      return { organizationId: org.id, venueId: venue.id, staffUserId: user.id }
    })
  }
}
