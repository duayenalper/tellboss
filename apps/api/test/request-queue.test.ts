import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestBoundary } from '../src/request-queue.service';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';

const staff: PolicyMembership = {
  userId: 'user-a', hotelId: 'hotel-a', active: true, role: 'DEPARTMENT_STAFF',
  departmentScope: 'Kat hizmetleri', departmentId: 'dept-a',
};

test('department read and claim share the same hotel and department query boundary', () => {
  const read = scopeFor(staff, 'requests.read')!;
  const claim = scopeFor(staff, 'requests.claim')!;
  assert.deepEqual(requestBoundary(read), { hotelId: 'hotel-a', targetDepartmentId: 'dept-a' });
  // Boundary deliberately excludes ownership/status so idempotent retries can read the current owner.
  assert.deepEqual(requestBoundary(claim), requestBoundary(read));
  assert.equal(scopeFor({ ...staff, active: false }, 'requests.claim'), null);
});

test('reception reads hotel queue but claims only marked reception department', () => {
  const reception = { ...staff, role: 'RECEPTION' as const };
  assert.deepEqual(requestBoundary(scopeFor(reception, 'requests.read')!), { hotelId: 'hotel-a' });
  assert.deepEqual(requestBoundary(scopeFor(reception, 'requests.claim')!), { hotelId: 'hotel-a', targetDepartment: { isReception: true } });
  for (const role of ['HOTEL_ADMIN', 'SHIFT_SUPERVISOR'] as const) {
    assert.equal(scopeFor({ ...staff, role }, 'requests.claim'), null);
  }
});
