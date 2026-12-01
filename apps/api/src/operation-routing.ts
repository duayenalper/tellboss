import type { Prisma } from '@prisma/client';
import type { OperationRoute } from '@tellboss/contracts';

type RouteCategory = { hotelId: string; active: boolean; primaryDepartmentId: string | null };
type RouteDepartment = { id: string; hotelId: string; name: string; active: boolean; isReception: boolean };

export function resolveRouting(category: RouteCategory, departments: readonly RouteDepartment[]): OperationRoute {
  if (!category.active) return { kind: 'INACTIVE', departmentId: null, departmentName: null };
  const active = departments.filter((d) => d.hotelId === category.hotelId && d.active);
  const primary = active.find((d) => d.id === category.primaryDepartmentId);
  if (primary) return { kind: 'PRIMARY', departmentId: primary.id, departmentName: primary.name };
  const fallback = active.find((d) => d.isReception);
  return fallback
    ? { kind: 'FALLBACK', departmentId: fallback.id, departmentName: fallback.name }
    : { kind: 'UNAVAILABLE', departmentId: null, departmentName: null };
}

// R1.Y3.A1 calls this inside the request creation transaction; never use a
// browser-supplied department or an unavailable/inactive result as a target.
export async function resolveCategoryTarget(db: Prisma.TransactionClient, hotelId: string, categoryId: string): Promise<OperationRoute> {
  const category = await db.category.findFirst({
    where: { hotelId, id: categoryId }, select: { hotelId: true, active: true, primaryDepartmentId: true },
  });
  if (!category) return { kind: 'UNAVAILABLE', departmentId: null, departmentName: null };
  const departments = await db.department.findMany({
    where: { hotelId, active: true, OR: [{ id: category.primaryDepartmentId ?? '' }, { isReception: true }] },
    select: { id: true, hotelId: true, name: true, active: true, isReception: true },
  });
  return resolveRouting(category, departments);
}

// PostgreSQL performs case normalization consistently with the legacy migration.
export async function operationKey(db: Prisma.TransactionClient, value: string): Promise<string> {
  const rows = await db.$queryRaw<{ key: string }[]>`SELECT lower(${value}::text) AS key`;
  return rows[0].key;
}
