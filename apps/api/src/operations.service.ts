import { createHash } from 'node:crypto';
import { eligibleForDepartment } from './request-queue.service';
import { HttpException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { OperationKind, OperationSnapshot } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { operationKey, resolveRouting } from './operation-routing';

type Db = Prisma.TransactionClient;
function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

@Injectable()
export class OperationsService {
  constructor(private readonly staff: StaffService) {}

  private async snapshot(db: Db, hotelId: string): Promise<OperationSnapshot> {
    const [rooms, departments, categories, members, pending] = await Promise.all([
      db.room.findMany({ where: { hotelId }, orderBy: [{ active: 'desc' }, { codeKey: 'asc' }],
        select: { id: true, code: true, active: true } }),
      db.department.findMany({ where: { hotelId }, orderBy: [{ active: 'desc' }, { nameKey: 'asc' }],
        select: { id: true, hotelId: true, name: true, active: true, isReception: true } }),
      db.category.findMany({ where: { hotelId }, orderBy: [{ active: 'desc' }, { nameKey: 'asc' }],
        select: { id: true, hotelId: true, name: true, active: true, primaryDepartmentId: true } }),
      db.membership.findMany({ where: { hotelId, active: true, user: { email: { not: null }, passwordHash: { not: null } } },
        select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true } }),
      db.staffInvitation.findMany({ where: { hotelId, acceptedAt: null, expiresAt: { gt: new Date() } },
        select: { id: true, hotelId: true, role: true, departmentId: true, departmentScope: true } }),
    ]);
    const displayDepartments = departments.map(({ hotelId: _, ...d }) => d);
    return {
      rooms, departments: displayDepartments,
      revision: createHash('sha256').update(JSON.stringify([rooms, departments, categories])).digest('hex'),
      activeMembers: members.length, pendingInvitations: pending.length,
      setupQueues: departments.filter(d => d.active).map(d => ({
        departmentId: d.id,
        activeRecipients: members.filter(m => eligibleForDepartment(m, d)).length,
        pendingRecipients: pending.filter(i => eligibleForDepartment({ ...i, userId: i.id, active: true }, d)).length,
      })),
      receptionFallback: displayDepartments.find((d) => d.active && d.isReception) ?? null,
      categories: categories.map(({ hotelId: _, ...c }) => ({
        ...c, effectiveTarget: resolveRouting({ ...c, hotelId }, departments),
      })),
    };
  }

  async list(authorization: string | undefined, expectedHotelId: string | undefined) {
    return this.staff.withScope(authorization, 'operations.manage', expectedHotelId ?? '', (db, scope) =>
      this.snapshot(db, scope.hotelId));
  }

  async save(authorization: string | undefined, kind: string, id: string | undefined, value: unknown) {
    if (!['rooms', 'departments', 'categories'].includes(kind)) fail('INVALID_INPUT', 400);
    const resource = kind as OperationKind;
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 400);
    const input = value as Record<string, unknown>;
    if (typeof input.hotelId !== 'string' || !input.hotelId || input.hotelId.length > 128 ||
        typeof input.label !== 'string' || !input.label.trim() || input.label.trim().length > 100 ||
        typeof input.active !== 'boolean' || (id !== undefined && (!id || id.length > 128))) fail('INVALID_INPUT', 400);
    if (resource === 'departments' && typeof input.isReception !== 'boolean') fail('INVALID_INPUT', 400);
    if (resource === 'categories' && input.primaryDepartmentId != null &&
        (typeof input.primaryDepartmentId !== 'string' || !input.primaryDepartmentId || input.primaryDepartmentId.length > 128)) fail('INVALID_INPUT', 400);
    const label = input.label.trim();
    const active = input.active;
    const expectedHotelId = input.hotelId;
    return this.staff.withScope(authorization, 'operations.manage', expectedHotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      if (id || (resource === 'departments' && input.isReception === true)) {
        if (typeof input.expectedRevision !== 'string' ||
            input.expectedRevision !== (await this.snapshot(db, hotelId)).revision) fail('OPERATION_CONFLICT', 409);
      }
      const key = await operationKey(db, label);
      if (resource === 'rooms') {
        if (id && !await db.room.findFirst({ where: { hotelId, id }, select: { id: true } })) fail('OPERATION_NOT_FOUND', 404);
        const duplicate = await db.room.findFirst({ where: { hotelId, codeKey: key, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
        if (duplicate) fail('ROOM_CODE_EXISTS', 409);
        const data = { code: label, codeKey: key, active };
        if (id) {
          await db.room.update({ where: { hotelId_id: { hotelId, id } }, data });
          if (!active) await db.roomQr.updateMany({ where: { hotelId, roomId: id, revokedAt: null }, data: { revokedAt: new Date() } });
        } else await db.room.create({ data: { hotelId, ...data } });
      } else if (resource === 'departments') {
        if (id && !await db.department.findFirst({ where: { hotelId, id }, select: { id: true } })) fail('OPERATION_NOT_FOUND', 404);
        const duplicate = await db.department.findFirst({ where: { hotelId, nameKey: key, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
        if (duplicate) fail('DEPARTMENT_NAME_EXISTS', 409);
        const isReception = input.isReception === true;
        // Keep exactly one configured fallback per hotel. A passive configured
        // fallback remains identifiable, but never counts as an effective route.
        if (isReception) await db.department.updateMany({
          where: { hotelId, isReception: true, ...(id ? { id: { not: id } } : {}) }, data: { isReception: false },
        });
        const data = { name: label, nameKey: key, active, isReception };
        if (id) await db.department.update({ where: { hotelId_id: { hotelId, id } }, data });
        else await db.department.create({ data: { hotelId, ...data } });
      } else {
        const current = id ? await db.category.findFirst({ where: { hotelId, id }, select: { primaryDepartmentId: true } }) : null;
        if (id && !current) fail('OPERATION_NOT_FOUND', 404);
        const duplicate = await db.category.findFirst({ where: { hotelId, nameKey: key, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
        if (duplicate) fail('CATEGORY_NAME_EXISTS', 409);
        const primaryDepartmentId = typeof input.primaryDepartmentId === 'string' ? input.primaryDepartmentId : null;
        if (primaryDepartmentId) {
          const department = await db.department.findFirst({ where: { hotelId, id: primaryDepartmentId }, select: { active: true } });
          if (!department || (!department.active && current?.primaryDepartmentId !== primaryDepartmentId)) fail('DEPARTMENT_INVALID', 400);
        }
        const data = { name: label, nameKey: key, active, primaryDepartmentId };
        if (id) await db.category.update({ where: { hotelId_id: { hotelId, id } }, data });
        else await db.category.create({ data: { hotelId, ...data } });
      }
      return this.snapshot(db, hotelId);
    });
  }
}
