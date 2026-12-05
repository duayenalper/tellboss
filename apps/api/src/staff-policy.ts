import type { StaffPermission, StaffRole } from '@tellboss/contracts';

export type PolicyMembership = {
  userId: string;
  hotelId: string;
  active: boolean;
  role: StaffRole;
  departmentScope: string | null;
  departmentId: string | null;
};

export type PolicyAction = StaffPermission | 'hotel.enter' |
  'requests.tracking.revoke' | 'requests.read' | 'requests.openReception' | 'requests.claim' | 'requests.resolve' |
  'requests.wait' | 'requests.resume' | 'requests.route' | 'requests.reassign' | 'requests.manageDelay' |
  'operations.manage' | 'reports.read' | 'export.read';

type Grant = { boundary: 'hotel' | 'department' | 'reception'; own?: true; unassigned?: true };
type Policy = Partial<Record<PolicyAction, Grant>>;
const hotel: Grant = { boundary: 'hotel' };
const department: Grant = { boundary: 'department' };
const reception: Grant = { boundary: 'reception' };

// PRODUCT.md: future operation grants define the boundary only; no endpoint is opened by this table.
const grants: Record<StaffRole, Policy> = {
  HOTEL_ADMIN: {
    'hotel.enter': hotel,
    'invitations.read': hotel, 'invitations.create': hotel, 'invitations.renew': hotel,
    'memberships.read': hotel, 'memberships.deactivate': hotel,
    'requests.tracking.revoke': hotel, 'requests.read': hotel, 'operations.manage': hotel, 'reports.read': hotel, 'export.read': hotel,
  },
  SHIFT_SUPERVISOR: {
    'hotel.enter': hotel, 'requests.read': hotel, 'requests.route': hotel,
    'requests.reassign': hotel, 'requests.manageDelay': hotel,
  },
  RECEPTION: {
    'hotel.enter': hotel, 'requests.read': hotel, 'requests.openReception': hotel,
    'requests.claim': { ...reception, unassigned: true }, 'requests.resolve': { ...reception, own: true },
  },
  DEPARTMENT_STAFF: {
    'hotel.enter': hotel, 'requests.read': department,
    'requests.claim': { ...department, unassigned: true }, 'requests.resolve': { ...department, own: true },
    'requests.wait': { ...department, own: true }, 'requests.resume': { ...department, own: true },
  },
};

// These restrictions must become database predicates before records are fetched.
// Reception queue is resolved by the operation model; departmentId is a stable relation.
export type PolicyScope = {
  hotelId: string;
  userId: string;
  departmentId?: string;
  queueKind?: 'RECEPTION';
  responsibleUserId?: string | null;
  requireOpen?: true;
};

export function scopeFor(membership: PolicyMembership | null | undefined, action: string): PolicyScope | null {
  if (!membership?.active || !membership.hotelId || !Object.hasOwn(grants, membership.role)) return null;
  const policy = grants[membership.role];
  if (!Object.hasOwn(policy, action)) return null;
  const grant = policy[action as PolicyAction];
  if (!grant) return null;
  const scope: PolicyScope = { hotelId: membership.hotelId, userId: membership.userId };
  if (grant.boundary === 'department') {
    if (!membership.departmentId) return null;
    scope.departmentId = membership.departmentId;
  }
  if (grant.boundary === 'reception') scope.queueKind = 'RECEPTION';
  if (grant.own) scope.responsibleUserId = membership.userId;
  if (grant.unassigned) {
    scope.responsibleUserId = null;
    scope.requireOpen = true;
  }
  return scope;
}

// Only currently implemented UI/API actions are projected to the web.
const currentPermissions: StaffPermission[] = [
  'invitations.read', 'invitations.create', 'invitations.renew', 'memberships.read', 'memberships.deactivate', 'operations.manage', 'requests.read', 'requests.claim', 'requests.resolve', 'requests.route', 'requests.reassign', 'requests.wait', 'requests.resume', 'requests.openReception', 'reports.read', 'export.read',
];

export function permissionsFor(membership: PolicyMembership | null): StaffPermission[] {
  return currentPermissions.filter((action) => scopeFor(membership, action) !== null);
}


// A queue recipient must be able to see, claim and resolve its work.
export function eligibleForDepartment(member: PolicyMembership, department: { id: string; active: boolean; isReception: boolean; hotelId?: string }): boolean {
  if (!department.active || (department.hotelId && department.hotelId !== member.hotelId)) return false;
  const matches = (scope: PolicyScope | null) => scope !== null &&
    (!scope.departmentId || scope.departmentId === department.id) &&
    (!scope.queueKind || department.isReception);
  return matches(scopeFor(member, 'requests.read')) && matches(scopeFor(member, 'requests.claim')) &&
    matches(scopeFor(member, 'requests.resolve'));
}
