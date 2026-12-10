import type { StaffRole, VenueRequestKind } from '@prisma/client'

export const DEPARTMENTS = ['HK', 'TECH', 'FRONTDESK', 'SERVICE'] as const
export type RequestDepartment = typeof DEPARTMENTS[number]

const BY_KIND: Record<VenueRequestKind, RequestDepartment> = {
  housekeeping: 'HK', amenity: 'HK', maintenance: 'TECH',
  frontdesk: 'FRONTDESK', other: 'FRONTDESK',
  call_waiter: 'SERVICE', bill_request: 'SERVICE',
}

export const departmentForKind = (kind: VenueRequestKind) => BY_KIND[kind]
export const kindsForDepartments = (departments: readonly RequestDepartment[]) =>
  (Object.keys(BY_KIND) as VenueRequestKind[]).filter(kind => departments.includes(BY_KIND[kind]))

/** Existing staff roles: agent handles technical/service; managers see the whole venue. */
export function departmentsForRoles(roles: readonly StaffRole[]): RequestDepartment[] {
  if (roles.some(role => role === 'owner' || role === 'manager' || role === 'platform_admin')) return [...DEPARTMENTS]
  const result = new Set<RequestDepartment>()
  for (const role of roles) {
    if (role === 'housekeeping') result.add('HK')
    if (role === 'frontdesk') result.add('FRONTDESK')
    if (role === 'agent') { result.add('TECH'); result.add('SERVICE') }
    if (role === 'kitchen') result.add('SERVICE')
  }
  return DEPARTMENTS.filter(d => result.has(d))
}
