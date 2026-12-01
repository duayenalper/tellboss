import { HttpException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { StaffRequestRow, StaffClaimResult, StaffRequestDetail, StaffResolveResult } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import type { PolicyScope } from './staff-policy';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

const select = {
  id: true, status: true, openedAt: true, firstClaimedAt: true, responsibleUserId: true, resolvedAt: true,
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
    canClaim: inClaimQueue && row.status === 'OPEN' && row.responsibleUserId === null && row.firstClaimedAt === null,
  };
}

function detail(row: DetailRow, claim: PolicyScope | null, resolve: PolicyScope | null): StaffRequestDetail {
  const canResolve = resolve !== null && row.status === 'IN_PROGRESS' && row.responsibleUserId === resolve.responsibleUserId &&
    (!resolve.departmentId || row.targetDepartmentId === resolve.departmentId) && (!resolve.queueKind || row.targetDepartment.isReception);
  return { ...view(row, claim), note: row.note, language: row.language === 'TR' ? 'tr' : 'en',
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
    return this.staff.withRequestScopes(auth, hotelId, async (db, read, claim, resolve) => {
      const row = await db.request.findFirst({ where: { ...requestBoundary(read), id: requestId }, select: detailSelect });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      return detail(row, claim, resolve);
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
        data: { status: 'RESOLVED', resolvedAt: now, updatedAt: now, guestMessage: input.guestMessage, internalNote: input.internalNote },
      });
      if (changed.count === 1) {
        await db.requestEvent.create({ data: { hotelId: scope.hotelId, requestId, type: 'RESOLVED', actorUserId: scope.userId, occurredAt: now } });
      }
      const row = await db.request.findFirst({ where, select: detailSelect });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      if (row.status !== 'RESOLVED' || !row.resolvedAt) fail('REQUEST_NOT_IN_PROGRESS', 409);
      if (row.guestMessage !== input.guestMessage || row.internalNote !== input.internalNote) fail('RESOLUTION_CONFLICT', 409);
      return { outcome: changed.count === 1 ? 'RESOLVED' : 'ALREADY_RESOLVED', request: detail(row, null, scope) };
    });
  }

  async claim(auth: string | undefined, requestId: string, value: unknown): Promise<StaffClaimResult> {
    const hotelId = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).hotelId : undefined;
    if (typeof hotelId !== 'string' || !hotelId || hotelId.length > 128 || !requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    return this.staff.withScope(auth, 'requests.claim', hotelId, async (db, scope) => {
      const where = { ...requestBoundary(scope), id: requestId };
      const now = new Date();
      const changed = await db.request.updateMany({
        where: { ...where, status: 'OPEN', responsibleUserId: null, firstClaimedAt: null },
        data: { status: 'IN_PROGRESS', responsibleUserId: scope.userId, firstClaimedAt: now, updatedAt: now },
      });
      if (changed.count === 1) {
        await db.requestEvent.create({
          data: { hotelId: scope.hotelId, requestId, type: 'CLAIMED', actorUserId: scope.userId, occurredAt: now },
        });
      }
      const row = await db.request.findFirst({ where, select });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      return { outcome: changed.count === 1 ? 'CLAIMED' : row.responsibleUserId === scope.userId ? 'ALREADY_MINE' : 'UNAVAILABLE', request: view(row, scope) };
    });
  }
}
