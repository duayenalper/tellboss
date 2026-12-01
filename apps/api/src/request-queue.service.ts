import { HttpException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { StaffRequestRow, StaffClaimResult, StaffRequestDetail, StaffResolveResult, StaffHandoverResult, StaffHandoverEvent } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { scopeFor, type PolicyScope, type PolicyMembership } from './staff-policy';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

const select = {
  id: true, status: true, openedAt: true, firstClaimedAt: true, responsibleUserId: true, resolvedAt: true, version: true,
  targetDepartmentId: true, room: { select: { code: true } }, category: { select: { name: true } },
  targetDepartment: { select: { name: true, isReception: true } },
  responsible: { select: { user: { select: { displayName: true } } } },
} as const satisfies Prisma.RequestSelect;
type QueueRow = Prisma.RequestGetPayload<{ select: typeof select }>;
const detailSelect = { ...select, note: true, language: true, guestMessage: true, internalNote: true, updatedAt: true } as const satisfies Prisma.RequestSelect;
type DetailRow = Prisma.RequestGetPayload<{ select: typeof detailSelect }>;

export function parseResolution(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
  const input = value as Record<string, unknown>;
  if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 ||
      typeof input.guestMessage !== 'string' || !input.guestMessage.trim() || input.guestMessage.length > 1000 ||
      input.guestMessage.includes('\u0000') ||
      (input.internalNote != null && (typeof input.internalNote !== 'string' || input.internalNote.length > 1000 || input.internalNote.includes('\u0000')))) fail('INVALID_INPUT', 400);
  return { hotelId: input.hotelId, guestMessage: input.guestMessage.trim(), internalNote: typeof input.internalNote === 'string' ? input.internalNote.trim() || null : null };
}


// Boundary only: the eligibility predicate must not hide an existing owner from a retry.
export function requestBoundary(scope: PolicyScope): Prisma.RequestWhereInput {
  return {
    hotelId: scope.hotelId,
    ...(scope.departmentId ? { targetDepartmentId: scope.departmentId } : {}),
    ...(scope.queueKind === 'RECEPTION' ? { targetDepartment: { isReception: true } } : {}),
  };
}

function view(row: QueueRow, scope: PolicyScope | null): StaffRequestRow {
  const inClaimQueue = scope !== null &&
    (!scope.departmentId || row.targetDepartmentId === scope.departmentId) &&
    (!scope.queueKind || row.targetDepartment.isReception);
  return {
    id: row.id, room: row.room.code, category: row.category.name, department: row.targetDepartment.name,
    status: row.status, openedAt: row.openedAt.toISOString(), firstClaimedAt: row.firstClaimedAt?.toISOString() ?? null,
    responsible: row.responsible?.user.displayName ?? null, responsibleUserId: row.responsibleUserId,
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
    canClaim: inClaimQueue && row.status === 'OPEN' && row.responsibleUserId === null,
  };
}

type Db = Prisma.TransactionClient;
type TargetDepartment = { id: string; name: string; isReception: boolean; active: boolean };
type TargetMember = PolicyMembership & { user: { displayName: string } };

export function eligibleForDepartment(member: PolicyMembership, department: TargetDepartment): boolean {
  const scope = scopeFor(member, 'requests.resolve');
  return department.active && scope !== null && scope.responsibleUserId === member.userId &&
    (scope.departmentId === department.id || (scope.queueKind === 'RECEPTION' && department.isReception));
}

export function parseHandover(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
  const input = value as Record<string, unknown>;
  if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 ||
      typeof input.targetId !== 'string' || !input.targetId || input.targetId.length > 128 ||
      typeof input.reason !== 'string' || !input.reason.trim() || input.reason.length > 500 || input.reason.includes('\u0000') ||
      typeof input.operationKey !== 'string' || !/^[a-f0-9]{32}$/.test(input.operationKey) ||
      typeof input.expectedVersion !== 'number' || !Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 0 || input.expectedVersion > 2147483646) fail('INVALID_INPUT', 400);
  return { hotelId: input.hotelId, targetId: input.targetId, reason: input.reason.trim(), operationKey: input.operationKey, expectedVersion: input.expectedVersion };
}

const departmentSelect = { id: true, name: true, isReception: true, active: true } as const;
const memberSelect = { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true,
  user: { select: { displayName: true } } } as const;

async function detail(db: Db, hotelId: string, row: DetailRow, claim: PolicyScope | null, resolve: PolicyScope | null,
  route: PolicyScope | null = null, reassign: PolicyScope | null = null): Promise<StaffRequestDetail> {
  const canResolve = resolve !== null && row.status === 'IN_PROGRESS' && row.responsibleUserId === resolve.responsibleUserId &&
    (!resolve.departmentId || row.targetDepartmentId === resolve.departmentId) && (!resolve.queueKind || row.targetDepartment.isReception);
  const open = row.status === 'OPEN' || row.status === 'IN_PROGRESS';
  const departments = open && (route || reassign) ? await db.department.findMany({
    where: { hotelId, active: true }, select: departmentSelect, orderBy: { nameKey: 'asc' },
  }) : [];
  const members = open && (route || reassign) ? await db.membership.findMany({
    where: { hotelId, active: true, role: { in: ['DEPARTMENT_STAFF', 'RECEPTION'] } }, select: memberSelect,
  }) : [];
  const owner = members.find((m) => m.userId === row.responsibleUserId);
  const currentDepartment = departments.find((d) => d.id === row.targetDepartmentId);
  const events = await db.requestEvent.findMany({
    where: { hotelId, requestId: row.id, type: { in: ['CLAIMED', 'ROUTED', 'REASSIGNED', 'RECLAIMED'] } },
    orderBy: [{ decisionVersion: { sort: 'asc', nulls: 'first' } }, { occurredAt: 'asc' }, { id: 'asc' }],
    select: { type: true, occurredAt: true, actorUserId: true, actor: { select: { user: { select: { displayName: true } } } },
      reason: true, fromDepartmentId: true, toDepartmentId: true, fromDepartmentName: true, toDepartmentName: true,
      fromResponsibleUserId: true, toResponsibleUserId: true, fromResponsibleName: true, toResponsibleName: true },
  });
  const history: StaffHandoverEvent[] = events.map(({ actor, type, occurredAt, ...fields }) => ({
    ...fields, type: type as StaffHandoverEvent['type'], occurredAt: occurredAt.toISOString(), actorName: actor?.user.displayName ?? null,
  }));
  return { ...view(row, claim), version: row.version, targetDepartmentId: row.targetDepartmentId,
    routeTargets: open && route ? departments.filter((d) => d.id !== row.targetDepartmentId).map((d) => ({ id: d.id, name: d.name, keepsOwner: !!owner && eligibleForDepartment(owner, d) })) : [],
    reassignTargets: open && reassign && currentDepartment ? members.filter((m) => m.userId !== row.responsibleUserId && eligibleForDepartment(m, currentDepartment)).map((m) => ({ id: m.userId, name: m.user.displayName })).sort((a, b) => a.name.localeCompare(b.name, 'tr')) : [],
    handoverHistory: history, note: row.note, language: row.language === 'TR' ? 'tr' : 'en',
    guestMessage: row.guestMessage, internalNote: row.internalNote, updatedAt: row.updatedAt.toISOString(), canResolve };
}

@Injectable()
export class RequestQueueService {
  constructor(private readonly staff: StaffService) {}

  async list(auth: string | undefined, hotelId: string | undefined): Promise<StaffRequestRow[]> {
    if (!hotelId || hotelId.length > 128) fail('INVALID_INPUT', 400);
    return this.staff.withRequestScopes(auth, hotelId, async (db, read, claim) => {
      const rows = await db.request.findMany({
        where: requestBoundary(read), select, orderBy: [{ status: 'asc' }, { openedAt: 'asc' }, { id: 'asc' }],
      });
      return rows.map((row) => view(row, claim));
    });
  }

  async detail(auth: string | undefined, hotelId: string | undefined, requestId: string): Promise<StaffRequestDetail> {
    if (!hotelId || hotelId.length > 128 || !requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    return this.staff.withRequestScopes(auth, hotelId, async (db, read, claim, resolve, route, reassign) => {
      const row = await db.request.findFirst({ where: { ...requestBoundary(read), id: requestId }, select: detailSelect });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      return detail(db, hotelId, row, claim, resolve, route, reassign);
    });
  }

  async resolve(auth: string | undefined, requestId: string, value: unknown): Promise<StaffResolveResult> {
    if (!requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    const input = parseResolution(value);
    return this.staff.withScope(auth, 'requests.resolve', input.hotelId, async (db, scope) => {
      // The own-work policy is enforced in both the write predicate and retry read.
      if (scope.responsibleUserId !== scope.userId) fail('REQUEST_NOT_FOUND', 404);
      const where = { ...requestBoundary(scope), id: requestId, responsibleUserId: scope.userId };
      const now = new Date();
      const changed = await db.request.updateMany({
        where: { ...where, status: 'IN_PROGRESS', resolvedAt: null },
        data: { status: 'RESOLVED', resolvedAt: now, updatedAt: now, version: { increment: 1 }, guestMessage: input.guestMessage, internalNote: input.internalNote },
      });
      if (changed.count === 1) {
        await db.requestEvent.create({ data: { hotelId: scope.hotelId, requestId, type: 'RESOLVED', actorUserId: scope.userId, occurredAt: now } });
      }
      const row = await db.request.findFirst({ where, select: detailSelect });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      if (row.status !== 'RESOLVED' || !row.resolvedAt) fail('REQUEST_NOT_IN_PROGRESS', 409);
      if (row.guestMessage !== input.guestMessage || row.internalNote !== input.internalNote) fail('RESOLUTION_CONFLICT', 409);
      return { outcome: changed.count === 1 ? 'RESOLVED' : 'ALREADY_RESOLVED', request: await detail(db, scope.hotelId, row, null, scope) };
    });
  }

  async handover(auth: string | undefined, requestId: string, action: 'route' | 'reassign', value: unknown): Promise<StaffHandoverResult> {
    if (!requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    const input = parseHandover(value);
    return this.staff.withScope(auth, action === 'route' ? 'requests.route' : 'requests.reassign', input.hotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      const where = { hotelId, id: requestId };
      const row = await db.request.findFirst({ where, select: detailSelect });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      const type = action === 'route' ? 'ROUTED' : 'REASSIGNED';
      const existing = await db.requestEvent.findUnique({
        where: { hotelId_requestId_operationKey: { hotelId, requestId, operationKey: input.operationKey } },
      });
      if (existing) {
        const target = action === 'route' ? existing.toDepartmentId : existing.toResponsibleUserId;
        if (existing.type !== type || existing.actorUserId !== scope.userId || existing.decisionVersion !== input.expectedVersion ||
            existing.reason !== input.reason || target !== input.targetId) fail('HANDOVER_KEY_CONFLICT', 409);
        return { outcome: 'ALREADY_APPLIED', request: await detail(db, hotelId, row, null, null, scope, scope) };
      }
      if (row.version !== input.expectedVersion) return { outcome: 'STALE', request: await detail(db, hotelId, row, null, null, scope, scope) };
      if (row.status !== 'OPEN' && row.status !== 'IN_PROGRESS') fail('HANDOVER_NOT_ALLOWED', 409);
      const department = await db.department.findFirst({ where: { hotelId, id: action === 'route' ? input.targetId : row.targetDepartmentId, active: true }, select: departmentSelect });
      if (!department) fail('TARGET_UNAVAILABLE', 409);
      if ((action === 'route' && department.id === row.targetDepartmentId) ||
          (action === 'reassign' && input.targetId === row.responsibleUserId)) fail('HANDOVER_NOT_ALLOWED', 409);
      const memberId = action === 'route' ? row.responsibleUserId : input.targetId;
      const member: TargetMember | null = memberId ? await db.membership.findUnique({ where: { userId_hotelId: { userId: memberId, hotelId } }, select: memberSelect }) : null;
      const owner = member && eligibleForDepartment(member, department) ? member : null;
      if (action === 'reassign' && !owner) fail('TARGET_UNAVAILABLE', 409);
      const now = new Date();
      const changed = await db.request.updateMany({
        where: { ...where, version: input.expectedVersion, status: { in: ['OPEN', 'IN_PROGRESS'] } },
        data: { targetDepartmentId: department.id, responsibleUserId: owner?.userId ?? null,
          status: owner ? 'IN_PROGRESS' : 'OPEN', firstClaimedAt: row.firstClaimedAt ?? (owner ? now : null), updatedAt: now, version: { increment: 1 } },
      });
      if (changed.count !== 1) {
        const latest = await db.request.findFirstOrThrow({ where, select: detailSelect });
        return { outcome: 'STALE', request: await detail(db, hotelId, latest, null, null, scope, scope) };
      }
      await db.requestEvent.create({ data: {
        hotelId, requestId, type, actorUserId: scope.userId, occurredAt: now, operationKey: input.operationKey, decisionVersion: input.expectedVersion,
        reason: input.reason, fromDepartmentId: row.targetDepartmentId, fromDepartmentName: row.targetDepartment.name,
        toDepartmentId: department.id, toDepartmentName: department.name,
        fromResponsibleUserId: row.responsibleUserId, fromResponsibleName: row.responsible?.user.displayName ?? null,
        toResponsibleUserId: owner?.userId ?? null, toResponsibleName: owner?.user.displayName ?? null,
      } });
      const current = await db.request.findFirstOrThrow({ where, select: detailSelect });
      return { outcome: 'APPLIED', request: await detail(db, hotelId, current, null, null, scope, scope) };
    });
  }

  async claim(auth: string | undefined, requestId: string, value: unknown): Promise<StaffClaimResult> {
    const hotelId = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).hotelId : undefined;
    if (typeof hotelId !== 'string' || !hotelId || hotelId.length > 128 || !requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    return this.staff.withScope(auth, 'requests.claim', hotelId, async (db, scope) => {
      const where = { ...requestBoundary(scope), id: requestId };
      const before = await db.request.findFirst({ where, select });
      if (!before) fail('REQUEST_NOT_FOUND', 404);
      const now = new Date();
      const changed = await db.request.updateMany({
        where: { ...where, status: 'OPEN', responsibleUserId: null, version: before.version },
        data: { status: 'IN_PROGRESS', responsibleUserId: scope.userId, firstClaimedAt: before.firstClaimedAt ?? now, updatedAt: now, version: { increment: 1 } },
      });
      const row = await db.request.findFirst({ where, select });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      if (changed.count === 1) {
        await db.requestEvent.create({
          data: { hotelId: scope.hotelId, requestId, type: before.firstClaimedAt ? 'RECLAIMED' : 'CLAIMED', actorUserId: scope.userId, occurredAt: now,
            decisionVersion: before.version, fromDepartmentId: before.targetDepartmentId, toDepartmentId: row.targetDepartmentId,
            fromDepartmentName: before.targetDepartment.name, toDepartmentName: row.targetDepartment.name,
            toResponsibleUserId: scope.userId, toResponsibleName: row.responsible?.user.displayName ?? null },
        });
      }
      return { outcome: changed.count === 1 ? 'CLAIMED' : row.responsibleUserId === scope.userId ? 'ALREADY_MINE' : 'UNAVAILABLE', request: view(row, scope) };
    });
  }
}
