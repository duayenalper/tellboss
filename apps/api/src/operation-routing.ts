import type { Prisma } from '@prisma/client';
import type { OperationRoute } from '@tellboss/contracts';
import { eligibleForDepartment, type PolicyMembership } from './staff-policy';

type RouteCategory = { hotelId: string; active: boolean; primaryDepartmentId: string | null };
type RouteDepartment = { id: string; hotelId: string; name: string; active: boolean; isReception: boolean };

export function resolveRouting(category: RouteCategory, departments: readonly RouteDepartment[], members: readonly PolicyMembership[]): OperationRoute {
  if (!category.active) return { kind: 'INACTIVE', departmentId: null, departmentName: null };
  const active = departments.filter((d) => d.hotelId === category.hotelId && d.active && members.some(m => eligibleForDepartment(m, d)));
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
  const { departments, members } = await routingInputs(db, hotelId);
  return resolveRouting(category, departments, members);
}

export async function routingInputs(db: Prisma.TransactionClient, hotelId: string) {
  const [departments, members] = await Promise.all([
    db.department.findMany({ where: { hotelId, active: true }, select: { id: true, hotelId: true, name: true, active: true, isReception: true } }),
    db.membership.findMany({ where: { hotelId, active: true, user: { email: { not: null }, passwordHash: { not: null } } },
      select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true } }),
  ]);
  return { departments, members };
}

// Public and reception opening options use the same rule as the transaction.
export async function availableCategories(db: Prisma.TransactionClient, hotelId: string) {
  const [categories, { departments, members }] = await Promise.all([
    db.category.findMany({ where: { hotelId, active: true }, select: { id: true, name: true, hotelId: true, active: true, primaryDepartmentId: true }, orderBy: { nameKey: 'asc' } }),
    routingInputs(db, hotelId),
  ]);
  return categories.filter(c => resolveRouting(c, departments, members).departmentId !== null).map(({ id, name }) => ({ id, name }));
}

// PostgreSQL performs case normalization consistently with the legacy migration.
export async function operationKey(db: Prisma.TransactionClient, value: string): Promise<string> {
  const rows = await db.$queryRaw<{ key: string }[]>`SELECT lower(${value}::text) AS key`;
  return rows[0].key;
}
