import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRouting } from '../src/operation-routing';

test('primary, reception fallback, inactive and unavailable routes are hotel-scoped', () => {
  const category = { hotelId: 'a', active: true, primaryDepartmentId: 'housekeeping-a' };
  const primary = { id: 'housekeeping-a', hotelId: 'a', name: 'Kat hizmetleri', active: true, isReception: false };
  const reception = { id: 'reception-a', hotelId: 'a', name: 'Yeni resepsiyon adı', active: true, isReception: true };
  const other = { id: 'reception-b', hotelId: 'b', name: 'Resepsiyon', active: true, isReception: true };
  assert.equal(resolveRouting(category, [primary, reception, other]).departmentId, primary.id);
  assert.deepEqual(resolveRouting(category, [{ ...primary, active: false }, reception, other]),
    { kind: 'FALLBACK', departmentId: reception.id, departmentName: reception.name });
  assert.equal(resolveRouting({ ...category, primaryDepartmentId: null }, [reception]).kind, 'FALLBACK');
  assert.equal(resolveRouting(category, [{ ...reception, active: false }, other]).kind, 'UNAVAILABLE');
  assert.equal(resolveRouting({ ...category, active: false }, [primary, reception]).kind, 'INACTIVE');
});
