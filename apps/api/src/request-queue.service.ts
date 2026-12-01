import { HttpException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { StaffRequestRow, StaffClaimResult } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import type { PolicyScope } from './staff-policy';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

const select = {
  id: true, status: true, openedAt: true, firstClaimedAt: true, responsibleUserId: true,
  targetDepartmentId: true, room: { select: { code: true } }, category: { select: { name: true } },
  targetDepartment: { select: { name: true, isReception: true } },
  responsible: { select: { user: { select: { displayName: true } } } },
} as const satisfies Prisma.RequestSelect;
type QueueRow = Prisma.RequestGetPayload<{ select: typeof select }>;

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
    canClaim: inClaimQueue && row.status === 'OPEN' && row.responsibleUserId === null && row.firstClaimedAt === null,
  };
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
