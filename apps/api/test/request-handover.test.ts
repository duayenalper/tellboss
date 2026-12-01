import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpException } from '@nestjs/common';
import { eligibleForDepartment, parseHandover } from '../src/request-queue.service';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';

const member: PolicyMembership = { userId: 'a', hotelId: 'hotel-a', active: true, role: 'DEPARTMENT_STAFF', departmentId: 'technical', departmentScope: null };
const technical = { id: 'technical', name: 'Teknik servis', active: true, isReception: false };

test('only existing active department or reception work scope can receive ownership', () => {
  assert.equal(eligibleForDepartment(member, technical), true);
  assert.equal(eligibleForDepartment(member, { ...technical, id: 'housekeeping' }), false);
  assert.equal(eligibleForDepartment({ ...member, active: false }, technical), false);
  assert.equal(eligibleForDepartment(member, { ...technical, active: false }), false);
  assert.equal(eligibleForDepartment({ ...member, role: 'RECEPTION', departmentId: null }, technical), false);
  assert.equal(eligibleForDepartment({ ...member, role: 'RECEPTION', departmentId: null }, { ...technical, isReception: true }), true);
  assert.equal(eligibleForDepartment({ ...member, role: 'HOTEL_ADMIN' }, technical), false);
});

test('handover permission is limited to shift supervisor', () => {
  for (const action of ['requests.route', 'requests.reassign']) {
    assert.equal(scopeFor({ ...member, role: 'SHIFT_SUPERVISOR' }, action)?.hotelId, 'hotel-a');
    for (const role of ['HOTEL_ADMIN', 'DEPARTMENT_STAFF', 'RECEPTION'] as const) assert.equal(scopeFor({ ...member, role }, action), null);
    assert.equal(scopeFor({ ...member, active: false, role: 'SHIFT_SUPERVISOR' }, action), null);
  }
});

test('handover command requires reason, stable operation key and expected version', () => {
  const command = { hotelId: 'hotel-a', targetId: 'technical', reason: '  Yanlış bölüm ', operationKey: 'a'.repeat(32), expectedVersion: 2 };
  assert.equal(parseHandover(command).reason, 'Yanlış bölüm');
  for (const invalid of [{ ...command, reason: ' ' }, { ...command, operationKey: 'bad' }, { ...command, expectedVersion: -1 }, { ...command, expectedVersion: 1.5 }]) {
    assert.throws(() => parseHandover(invalid), (error) => error instanceof HttpException && error.getStatus() === 400);
  }
});
