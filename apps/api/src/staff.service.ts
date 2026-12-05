import { HttpException, Injectable } from '@nestjs/common';
import { Prisma, type StaffInvitation as DbInvitation } from '@prisma/client';
import type {
  StaffContext, StaffInvitation, StaffInvitationLink, StaffLoginResponse, StaffMembership,
  StaffRole, StaffSuccess, StaffMember, StaffInvitationAcceptance,
} from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { permissionsFor, scopeFor, type PolicyAction, type PolicyScope, type PolicyMembership } from './staff-policy';
import { operationKey } from './operation-routing';
import { hashPassword, isToken, newToken, normalizedEmail, tokenHash, validPassword, verifyPassword } from './staff-credentials';

import { integerSetting } from './deployment';
const INVITE_MS = 48 * 60 * 60 * 1000;
const roles: readonly StaffRole[] = ['HOTEL_ADMIN', 'SHIFT_SUPERVISOR', 'RECEPTION', 'DEPARTMENT_STAFF'];
type Db = Prisma.TransactionClient;
type StaffError =
  | 'INVALID_INPUT' | 'INVALID_CREDENTIALS' | 'SESSION_REQUIRED' | 'HOTEL_ACCESS_DENIED'
  | 'HOTEL_NOT_SELECTED' | 'ADMIN_REQUIRED' | 'INVITE_EXISTS' | 'INVITE_INVALID'
  | 'INVITE_EXPIRED' | 'INVITE_USED' | 'MEMBERSHIP_EXISTS' | 'DATABASE_UNAVAILABLE'
  | 'MEMBERSHIP_NOT_FOUND' | 'SELF_DEACTIVATION' | 'DEPARTMENT_INVALID';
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
const invitationView = { id: true, email: true, role: true, departmentScope: true, departmentId: true, expiresAt: true, acceptedAt: true, department: { select: { name: true } } } as const;
function viewInvitation(invite: Pick<DbInvitation, Exclude<keyof typeof invitationView, 'department'>> & { department?: { name: string } | null }): StaffInvitation {
  return {
    id: invite.id, email: invite.email, role: invite.role, departmentScope: invite.department?.name ?? invite.departmentScope, departmentId: invite.departmentId,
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
        memberships: { where: { active: true, hotel: { accessEndedAt: null } }, orderBy: { hotelId: 'asc' },
          select: { hotelId: true, role: true, departmentScope: true, departmentId: true, department: { select: { name: true } }, hotel: { select: { name: true } } } },
      },
    });
    if (!user?.email) fail('SESSION_REQUIRED', 401);
    const memberships: StaffMembership[] = user.memberships.map((m) => ({
      hotelId: m.hotelId, hotelName: m.hotel.name, role: m.role, departmentScope: m.department?.name ?? m.departmentScope, departmentId: m.departmentId,
    }));
    const selected = memberships.find((m) => m.hotelId === selectedHotelId) ?? null;
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      memberships, selected,
      permissions: permissionsFor(selected ? { ...selected, userId, active: true } : null),
      accessLost: selectedHotelId !== null && selected === null,
    };
  }

  // Always resolve the selected membership inside the same transaction as its query.
  private async activeMembership(db: Db, authorization: string | undefined, expectedHotelId?: string): Promise<PolicyMembership> {
    const session = await this.session(db, authorization);
    if (!session.selectedHotelId) fail('HOTEL_NOT_SELECTED', 403);
    if (expectedHotelId !== undefined && expectedHotelId !== session.selectedHotelId) fail('HOTEL_ACCESS_DENIED', 403);
    const membership = await db.membership.findUnique({
      where: { userId_hotelId: { userId: session.userId, hotelId: session.selectedHotelId } },
      select: { userId: true, hotelId: true, active: true, role: true, departmentScope: true, departmentId: true, hotel: { select: { accessEndedAt: true } } },
    });
    if (!membership?.active || membership.hotel.accessEndedAt) fail('HOTEL_ACCESS_DENIED', 403);
    return membership;
  }

  private async authorize(db: Db, authorization: string | undefined, action: PolicyAction, expectedHotelId?: string) {
    const membership = await this.activeMembership(db, authorization, expectedHotelId);
    const scope = scopeFor(membership, action);
    if (!scope) fail('ADMIN_REQUIRED', 403);
    return scope;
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

  // Operations reuse the same selected-membership decision and transaction.
  async withScope<T>(authorization: string | undefined, action: PolicyAction, expectedHotelId: string,
    fn: (db: Db, scope: PolicyScope) => Promise<T>): Promise<T> {
    return this.transaction(async (tx) => {
      const scope = await this.authorize(tx, authorization, action, expectedHotelId);
      return fn(tx, scope);
    });
  }

  // List visibility and optional claim/resolve permissions are computed from the same active membership.
  async withRequestScopes<T>(authorization: string | undefined, hotelId: string,
    fn: (db: Db, read: PolicyScope, claim: PolicyScope | null, resolve: PolicyScope | null, route: PolicyScope | null, reassign: PolicyScope | null, wait: PolicyScope | null, resume: PolicyScope | null) => Promise<T>): Promise<T> {
    return this.transaction(async (tx) => {
      const membership = await this.activeMembership(tx, authorization, hotelId);
      const read = scopeFor(membership, 'requests.read');
      if (!read) fail('HOTEL_ACCESS_DENIED', 403);
      return fn(tx, read, scopeFor(membership, 'requests.claim'), scopeFor(membership, 'requests.resolve'), scopeFor(membership, 'requests.route'), scopeFor(membership, 'requests.reassign'), scopeFor(membership, 'requests.wait'), scopeFor(membership, 'requests.resume'));
    });
  }

  async login(value: unknown): Promise<StaffLoginResponse> {
    const input = body(value);
    const email = normalizedEmail(input.email);
    if (!email || !validPassword(input.password)) fail('INVALID_INPUT', 400);
    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true, passwordHash: true } });
    if (!await verifyPassword(input.password, user?.passwordHash) || !user) fail('INVALID_CREDENTIALS', 401);
    const token = newToken();
    const expiresAt = new Date(Date.now() + integerSetting('STAFF_SESSION_HOURS', 8, 1, 168) * 3600000);
    return this.transaction(async (tx) => {
      const initial = await this.context(tx, user.id, null);
      const selected = initial.memberships.length === 1 ? initial.memberships[0] : null;
      await tx.staffSession.create({ data: {
        tokenHash: tokenHash(token), userId: user.id, selectedHotelId: selected?.hotelId ?? null, expiresAt,
      } });
      return { sessionToken: token, expiresAt: expiresAt.toISOString(), context: { ...initial, selected,
        permissions: permissionsFor(selected ? { ...selected, userId: user.id, active: true } : null) } };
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
      if (!context.selected || !scopeFor({ ...context.selected, userId: session.userId, active: true }, 'hotel.enter')) fail('HOTEL_ACCESS_DENIED', 403);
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
      const scope = await this.authorize(tx, authorization, 'invitations.read');
      if (expectedHotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      return (await tx.staffInvitation.findMany({ where: { hotelId: scope.hotelId }, orderBy: { createdAt: 'desc' }, select: invitationView }))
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
    if (input.departmentId != null && (typeof input.departmentId !== 'string' || !input.departmentId || input.departmentId.length > 128)) fail('INVALID_INPUT', 400);
    const departmentId = typeof input.departmentId === 'string' ? input.departmentId : null;
    if ((departmentScope || departmentId) && role !== 'DEPARTMENT_STAFF') fail('INVALID_INPUT', 400);
    if (role === 'DEPARTMENT_STAFF' && !departmentScope && !departmentId) fail('DEPARTMENT_INVALID', 400);
    const token = newToken();
    return this.transaction(async (tx) => {
      const scope = await this.authorize(tx, authorization, 'invitations.create');
      if (input.hotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      const existingMembership = await tx.membership.findFirst({
        where: { hotelId: scope.hotelId, user: { email } }, select: { userId: true },
      });
      if (existingMembership) fail('MEMBERSHIP_EXISTS', 409);
      const existing = await tx.staffInvitation.findUnique({
        where: { hotelId_email: { hotelId: scope.hotelId, email } }, select: { id: true },
      });
      if (existing) fail('INVITE_EXISTS', 409);
      const department = departmentId || departmentScope ? await tx.department.findFirst({
        where: { hotelId: scope.hotelId, active: true, ...(departmentId ? { id: departmentId } : { nameKey: await operationKey(tx, departmentScope!) }) },
        select: { id: true, name: true },
      }) : null;
      if ((departmentId || departmentScope) && !department) fail('DEPARTMENT_INVALID', 400);
      const invite = await tx.staffInvitation.create({ data: {
        hotelId: scope.hotelId, createdById: scope.userId, email, role, departmentScope: department?.name ?? null, departmentId: department?.id ?? null,
        tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + INVITE_MS),
      } });
      if(role==='HOTEL_ADMIN')await tx.hotelManagementEvent.create({data:{hotelId:scope.hotelId,actorUserId:scope.userId,kind:'ADMIN_INVITED',reason:'Yönetici daveti',result:'PENDING'}});
      return { invitation: viewInvitation(invite), token };
    });
  }

  async renewInvitation(authorization: string | undefined, id: string): Promise<StaffInvitationLink> {
    const token = newToken();
    return this.transaction(async (tx) => {
      const scope = await this.authorize(tx, authorization, 'invitations.renew');
      const invite = await tx.staffInvitation.findFirst({ where: { id, hotelId: scope.hotelId } });
      if (!invite) fail('INVITE_INVALID', 404);
      if (invite.acceptedAt) fail('INVITE_USED', 409);
      const updated = await tx.staffInvitation.update({
        where: { id: invite.id, hotelId: scope.hotelId }, data: { tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + INVITE_MS) }, select: invitationView,
      });
      return { invitation: viewInvitation(updated), token };
    });
  }

  async memberships(authorization: string | undefined, expectedHotelId: string | undefined): Promise<StaffMember[]> {
    return this.transaction(async (tx) => {
      const scope = await this.authorize(tx, authorization, 'memberships.read');
      if (expectedHotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      const members = await tx.membership.findMany({
        where: { hotelId: scope.hotelId, user: { email: { not: null }, passwordHash: { not: null } } },
        select: { userId: true, active: true, role: true, departmentScope: true, departmentId: true, department: { select: { name: true } },
          user: { select: { displayName: true, email: true } } },
        orderBy: [{ active: 'desc' }, { userId: 'asc' }],
      });
      const actor = await tx.membership.findUnique({
        where: { userId_hotelId: { userId: scope.userId, hotelId: scope.hotelId } },
        select: { userId: true, hotelId: true, active: true, role: true, departmentScope: true, departmentId: true },
      });
      const canDeactivate = scopeFor(actor, 'memberships.deactivate') !== null;
      return members.map((member) => ({
        userId: member.userId,
        displayName: member.user.displayName,
        email: member.user.email!, // filtered by the query
        role: member.role, departmentScope: member.department?.name ?? member.departmentScope, departmentId: member.departmentId, active: member.active,
        canDeactivate: canDeactivate && member.active && member.userId !== scope.userId && member.role !== 'HOTEL_ADMIN',
      }));
    });
  }

  async deactivateMembership(authorization: string | undefined, userId: string, value: unknown): Promise<StaffSuccess> {
    const input = body(value);
    if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 || !userId || userId.length > 128) {
      fail('INVALID_INPUT', 400);
    }
    return this.transaction(async (tx) => {
      const scope = await this.authorize(tx, authorization, 'memberships.deactivate');
      if (input.hotelId !== scope.hotelId) fail('HOTEL_ACCESS_DENIED', 403);
      if (userId === scope.userId) fail('SELF_DEACTIVATION', 409);
      const where = { hotelId: scope.hotelId, userId, user: { email: { not: null }, passwordHash: { not: null } } };
      const existing = await tx.membership.findFirst({ where, select: { active: true } });
      if (!existing) fail('MEMBERSHIP_NOT_FOUND', 404);
      if (existing.active) {
        const target = await tx.membership.findUniqueOrThrow({where:{userId_hotelId:{userId,hotelId:scope.hotelId}}});
        if(target.role==='HOTEL_ADMIN'){
          if(await tx.membership.count({where:{hotelId:scope.hotelId,active:true,role:'HOTEL_ADMIN'}})<2)fail('SELF_DEACTIVATION',409);
          // Explicit management transfer records the reason; ordinary deactivation cannot remove an admin.
          fail('ADMIN_REQUIRED',403);
        }
        await tx.membership.updateMany({ where: { ...where, active: true }, data: { active: false } });
      }
      // Never delete the identity/history or revoke the global session. The next
      // scoped request checks active membership, and another hotel remains selectable.
      return ok;
    });
  }

  async acceptInvitation(value: unknown): Promise<StaffInvitationAcceptance> {
    const input = body(value);
    const email = normalizedEmail(input.email);
    if (!email || !isToken(input.token) || !validPassword(input.password)) fail('INVALID_INPUT', 400);
    if (input.displayName != null && (typeof input.displayName !== 'string' || input.displayName.length > 100)) fail('INVALID_INPUT', 400);
    const displayName = typeof input.displayName === 'string' ? input.displayName.trim() : '';
    const hash = tokenHash(input.token);
    const password = input.password;
    return this.transaction(async (tx) => {
      const invite = await tx.staffInvitation.findUnique({ where: { tokenHash: hash } });
      if (!invite || invite.email !== email || await tx.hotel.findFirst({where:{id:invite.hotelId,accessEndedAt:{not:null}}})) fail('INVITE_INVALID', 404);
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
        userId: user.id, hotelId: invite.hotelId, role: invite.role, departmentScope: invite.departmentScope, departmentId: invite.departmentId,
      } });
      if(invite.role==='HOTEL_ADMIN')await tx.hotelManagementEvent.create({data:{hotelId:invite.hotelId,actorUserId:user.id,kind:'ADMIN_ACCEPTED',reason:'Yönetici daveti kabul edildi',result:'ACTIVE'}});
      return { ok: true as const, hotelId: invite.hotelId, role: invite.role };
    });
  }
}
