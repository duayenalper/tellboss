import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PolicyMembership } from '../src/staff-policy';
import { resolveRouting } from '../src/operation-routing';

test('primary, reception fallback, inactive and unavailable routes are hotel-scoped', () => {
  const category = { hotelId: 'a', active: true, primaryDepartmentId: 'housekeeping-a' };
  const primary = { id: 'housekeeping-a', hotelId: 'a', name: 'Kat hizmetleri', active: true, isReception: false };
  const reception = { id: 'reception-a', hotelId: 'a', name: 'Yeni resepsiyon adı', active: true, isReception: true };
  const other = { id: 'reception-b', hotelId: 'b', name: 'Resepsiyon', active: true, isReception: true };
  const staff: PolicyMembership = { userId: 'staff', hotelId: 'a', active: true, role: 'DEPARTMENT_STAFF', departmentId: primary.id, departmentScope: null };
  const receptionist: PolicyMembership = { ...staff, userId: 'reception', role: 'RECEPTION', departmentId: null };
  const members = [staff, receptionist];
  assert.equal(resolveRouting(category, [primary, reception, other], members).departmentId, primary.id);
  assert.equal(resolveRouting(category, [primary, reception, other], [receptionist]).kind, 'FALLBACK');
  assert.equal(resolveRouting(category, [primary, reception, other], [{ ...staff, active: false }, { ...receptionist, hotelId: 'b' }]).kind, 'UNAVAILABLE');
  assert.deepEqual(resolveRouting(category, [{ ...primary, active: false }, reception, other], members),
    { kind: 'FALLBACK', departmentId: reception.id, departmentName: reception.name });
  assert.equal(resolveRouting({ ...category, primaryDepartmentId: null }, [reception], members).kind, 'FALLBACK');
  assert.equal(resolveRouting(category, [{ ...reception, active: false }, other], members).kind, 'UNAVAILABLE');
  assert.equal(resolveRouting({ ...category, active: false }, [primary, reception], members).kind, 'INACTIVE');
});
