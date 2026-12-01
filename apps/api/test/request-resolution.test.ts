import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpException } from '@nestjs/common';
import { parseResolution } from '../src/request-queue.service';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';

test('resolution requires a separate public message and normalizes optional private note', () => {
  assert.deepEqual(parseResolution({ hotelId: 'hotel-a', guestMessage: '  Teslim edildi. ', internalNote: '  İç not  ' }),
    { hotelId: 'hotel-a', guestMessage: 'Teslim edildi.', internalNote: 'İç not' });
  assert.deepEqual(parseResolution({ hotelId: 'hotel-a', guestMessage: 'Teslim edildi.', internalNote: '  ' }),
    { hotelId: 'hotel-a', guestMessage: 'Teslim edildi.', internalNote: null });
  for (const input of [
    { hotelId: 'hotel-a', guestMessage: ' ', internalNote: 'İç not' },
    { hotelId: 'hotel-a', guestMessage: 'x'.repeat(1001) },
    { hotelId: 'hotel-a', guestMessage: 'Teslim edildi.', internalNote: 'x'.repeat(1001) },
    { hotelId: 'hotel-a', guestMessage: 'Teslim edildi.', internalNote: 123 },
  ]) assert.throws(() => parseResolution(input), (e) => e instanceof HttpException && e.getStatus() === 400);
});

test('resolve policy restricts operation to own work and active scoped membership', () => {
  const staff: PolicyMembership = { userId: 'user-a', hotelId: 'hotel-a', active: true, role: 'DEPARTMENT_STAFF', departmentId: 'dept-a', departmentScope: null };
  assert.deepEqual(scopeFor(staff, 'requests.resolve'), { userId: 'user-a', hotelId: 'hotel-a', departmentId: 'dept-a', responsibleUserId: 'user-a' });
  assert.deepEqual(scopeFor({ ...staff, role: 'RECEPTION' }, 'requests.resolve'), { userId: 'user-a', hotelId: 'hotel-a', queueKind: 'RECEPTION', responsibleUserId: 'user-a' });
  assert.equal(scopeFor({ ...staff, active: false }, 'requests.resolve'), null);
  assert.equal(scopeFor({ ...staff, role: 'HOTEL_ADMIN' }, 'requests.resolve'), null);
});
