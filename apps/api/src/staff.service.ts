import { HttpException, Injectable } from '@nestjs/common';
import { Prisma, type StaffInvitation as DbInvitation } from '@prisma/client';
import type {
  StaffContext, StaffInvitation, StaffInvitationLink, StaffLoginResponse, StaffMembership,
  StaffRole, StaffSuccess,
} from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { hashPassword, isToken, newToken, normalizedEmail, tokenHash, validPassword, verifyPassword } from './staff-credentials';

const SESSION_MS = 8 * 60 * 60 * 1000;
const INVITE_MS = 48 * 60 * 60 * 1000;
const roles: readonly StaffRole[] = ['HOTEL_ADMIN', 'SHIFT_SUPERVISOR', 'RECEPTION', 'DEPARTMENT_STAFF'];
type Db = Prisma.TransactionClient;
type StaffError =
  | 'INVALID_INPUT' | 'INVALID_CREDENTIALS' | 'SESSION_REQUIRED' | 'HOTEL_ACCESS_DENIED'
  | 'HOTEL_NOT_SELECTED' | 'ADMIN_REQUIRED' | 'INVITE_EXISTS' | 'INVITE_INVALID'
  | 'INVITE_EXPIRED' | 'INVITE_USED' | 'MEMBERSHIP_EXISTS' | 'DATABASE_UNAVAILABLE';
const ok: StaffSuccess = { ok: true };

function fail(code: StaffError, status: number): never {
  throw new HttpException({ code }, status);
}
function body(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
  return value as Record<string, unknown>;
}
function bearer(value: string | undefined): string {
  const token = value?.match(/^Bearer ([A-Za-z0-9_-]{43})$/i)?.[1];
  if (!token) fail('SESSION_REQUIRED', 401);
  return tokenHash(token);
}
function viewInvitation(invite: DbInvitation): StaffInvitation {
  return {
    id: invite.id, email: invite.email, role: invite.role, departmentScope: invite.departmentScope,
    expiresAt: invite.expiresAt.toISOString(),
    status: invite.acceptedAt ? 'ACCEPTED' : invite.expiresAt <= new Date() ? 'EXPIRED' : 'PENDING',
  };
}

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  // Resolve an opaque session and its membership on each request, never from client role/identity.
  private async session(db: Db, authorization: string | undefined) {
    const session = await db.staffSession.findFirst({
      where: { tokenHash: bearer(authorization), revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userId: true, selectedHotelId: true },
    });
    if (!session) fail('SESSION_REQUIRED', 401);
    return session;
  }

  private async context(db: Db, userId: string, selectedHotelId: string | null): Promise<StaffContext> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, displayName: true,
        memberships: { where: { active: true }, orderBy: { hotelId: 'asc' },
          select: { hotelId: true, role: true, departmentScope: true, hotel: { select: { name: true } } } },
      },
    });
    if (!user?.email) fail('SESSION_REQUIRED', 401);
    const memberships: StaffMembership[] = user.memberships.map((m) => ({
      hotelId: m.hotelId, hotelName: m.hotel.name, role: m.role, departmentScope: m.departmentScope,
    }));
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      memberships, selected: memberships.find((m) => m.hotelId === selectedHotelId) ?? null,
    };
  }

  private async admin(db: Db, authorization: string | undefined) {
    const session = await this.session(db, authorization);
    if (!session.selectedHotelId) fail('HOTEL_NOT_SELECTED', 403);
    const membership = await db.membership.findUnique({
      where: { userId_hotelId: { userId: session.userId, hotelId: session.selectedHotelId } },
      select: { active: true, role: true },
    });
    if (!membership?.active || membership.role !== 'HOTEL_ADMIN') fail('ADMIN_REQUIRED', 403);
    return { userId: session.userId, hotelId: session.selectedHotelId };
  }

  private async transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.prisma.$transaction(fn, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 10000 });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            (error.code === 'P2034' || error.code === 'P2002')) continue;
        throw error;
      }
    }
    return fail('DATABASE_UNAVAILABLE', 503);
  }

  async login(value: unknown): Promise<StaffLoginResponse> {
    const input = body(value);
    const email = normalizedEmail(input.email);
    if (!email || !validPassword(input.password)) fail('INVALID_INPUT', 400);
    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true, passwordHash: true } });
    if (!await verifyPassword(input.password, user?.passwordHash) || !user) fail('INVALID_CREDENTIALS', 401);
    const token = newToken();
    const expiresAt = new Date(Date.now() + SESSION_MS);
    return this.transaction(async (tx) => {
      const initial = await this.context(tx, user.id, null);
      const selected = initial.memberships.length === 1 ? initial.memberships[0] : null;
      await tx.staffSession.create({ data: {
        tokenHash: tokenHash(token), userId: user.id, selectedHotelId: selected?.hotelId ?? null, expiresAt,
      } });
      return { sessionToken: token, expiresAt: expiresAt.toISOString(), context: { ...initial, selected } };
    });
  }

  async getContext(authorization: string | undefined): Promise<StaffContext> {
    return this.transaction(async (tx) => {
      const session = await this.session(tx, authorization);
      return this.context(tx, session.userId, session.selectedHotelId);
    });
  }

  async selectHotel(authorization: string | undefined, value: unknown): Promise<StaffContext> {
    const input = body(value);
    if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128) fail('INVALID_INPUT', 400);
    const hotelId = input.hotelId;
    return this.transaction(async (tx) => {
      const session = await this.session(tx, authorization);
      const context = await this.context(tx, session.userId, hotelId);
      if (!context.selected) fail('HOTEL_ACCESS_DENIED', 403);
      await tx.staffSession.update({ where: { id: session.id }, data: { selectedHotelId: hotelId } });
      return context;
    });
  }

  async logout(authorization: string | undefined): Promise<StaffSuccess> {
    const result = await this.prisma.staffSession.updateMany({
      where: { tokenHash: bearer(authorization), revokedAt: null, expiresAt: { gt: new Date() } },
      data: { revokedAt: new Date() },
    });
    if (result.count !== 1) fail('SESSION_REQUIRED', 401);
    return ok;
  }

  async invitations(authorization: string | undefined, expectedHotelId: string | undefined): Promise<StaffInvitation[]> {
    return this.transaction(async (tx) => {
      const scope = await this.admin(tx, authorization);
      if (expectedHotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      return (await tx.staffInvitation.findMany({ where: { hotelId: scope.hotelId }, orderBy: { createdAt: 'desc' } }))
        .map(viewInvitation);
    });
  }

  async createInvitation(authorization: string | undefined, value: unknown): Promise<StaffInvitationLink> {
    const input = body(value);
    const email = normalizedEmail(input.email);
    if (!email || typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 || typeof input.role !== 'string' || !roles.includes(input.role as StaffRole)) fail('INVALID_INPUT', 400);
    const role = input.role as StaffRole;
    if (input.departmentScope != null && (typeof input.departmentScope !== 'string' || input.departmentScope.length > 100)) {
      fail('INVALID_INPUT', 400);
    }
    const departmentScope = typeof input.departmentScope === 'string' ? input.departmentScope.trim() || null : null;
    if (departmentScope && role !== 'DEPARTMENT_STAFF') fail('INVALID_INPUT', 400);
    const token = newToken();
    return this.transaction(async (tx) => {
      const scope = await this.admin(tx, authorization);
      if (input.hotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      const existingMembership = await tx.membership.findFirst({
        where: { hotelId: scope.hotelId, user: { email } }, select: { userId: true },
      });
      if (existingMembership) fail('MEMBERSHIP_EXISTS', 409);
      const existing = await tx.staffInvitation.findUnique({
        where: { hotelId_email: { hotelId: scope.hotelId, email } }, select: { id: true },
      });
      if (existing) fail('INVITE_EXISTS', 409);
      const invite = await tx.staffInvitation.create({ data: {
        hotelId: scope.hotelId, createdById: scope.userId, email, role, departmentScope,
        tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + INVITE_MS),
      } });
      return { invitation: viewInvitation(invite), token };
    });
  }

  async renewInvitation(authorization: string | undefined, id: string): Promise<StaffInvitationLink> {
    const token = newToken();
    return this.transaction(async (tx) => {
      const scope = await this.admin(tx, authorization);
      const invite = await tx.staffInvitation.findFirst({ where: { id, hotelId: scope.hotelId } });
      if (!invite) fail('INVITE_INVALID', 404);
      if (invite.acceptedAt) fail('INVITE_USED', 409);
      const updated = await tx.staffInvitation.update({
        where: { id: invite.id }, data: { tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + INVITE_MS) },
      });
      return { invitation: viewInvitation(updated), token };
    });
  }

  async acceptInvitation(value: unknown): Promise<StaffSuccess> {
    const input = body(value);
    const email = normalizedEmail(input.email);
    if (!email || !isToken(input.token) || !validPassword(input.password)) fail('INVALID_INPUT', 400);
    if (input.displayName != null && (typeof input.displayName !== 'string' || input.displayName.length > 100)) fail('INVALID_INPUT', 400);
    const displayName = typeof input.displayName === 'string' ? input.displayName.trim() : '';
    const hash = tokenHash(input.token);
    const password = input.password;
    return this.transaction(async (tx) => {
      const invite = await tx.staffInvitation.findUnique({ where: { tokenHash: hash } });
      if (!invite || invite.email !== email) fail('INVITE_INVALID', 404);
      if (invite.acceptedAt) fail('INVITE_USED', 409);
      if (invite.expiresAt <= new Date()) fail('INVITE_EXPIRED', 410);
      // Existing identity must prove its password; an invite never resets that password.
      let user = await tx.user.findUnique({ where: { email }, select: { id: true, passwordHash: true } });
      if (user) {
        if (!await verifyPassword(password, user.passwordHash)) fail('INVALID_CREDENTIALS', 401);
      } else {
        if (!displayName) fail('INVALID_INPUT', 400);
        user = await tx.user.create({
          data: { email, displayName, passwordHash: await hashPassword(password) },
          select: { id: true, passwordHash: true },
        });
      }
      const membership = await tx.membership.findUnique({
        where: { userId_hotelId: { userId: user.id, hotelId: invite.hotelId } },
      });
      if (membership) fail('MEMBERSHIP_EXISTS', 409);
      // The token claim and membership insert are one transaction; renewal/parallel
      // acceptance cannot leave an extra user or membership behind.
      const claim = await tx.staffInvitation.updateMany({
        where: { id: invite.id, tokenHash: hash, acceptedAt: null, expiresAt: { gt: new Date() } },
        data: { acceptedAt: new Date(), acceptedById: user.id },
      });
      if (claim.count !== 1) fail('INVITE_INVALID', 404);
      await tx.membership.create({ data: {
        userId: user.id, hotelId: invite.hotelId, role: invite.role, departmentScope: invite.departmentScope,
      } });
      return ok;
    });
  }
}
