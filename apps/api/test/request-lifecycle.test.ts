import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guestActions } from '../src/request-tracking.service';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';

test('no configured deadline permits manual approval/dispute and never enables automatic followup', () => {
  const now = new Date('2026-12-01T12:00:00Z');
  assert.deepEqual(guestActions('RESOLVED', null, now), ['approve', 'dispute']);
  assert.deepEqual(guestActions('CLOSED', null, now), []);
  assert.deepEqual(guestActions('IN_PROGRESS', null, now), []);
  assert.deepEqual(guestActions('WAITING', null, now), []);
});
test('deadline boundary is exclusive; only explicit new linked action after deadline', () => {
  const deadline = new Date('2026-12-01T12:00:00Z');
  assert.deepEqual(guestActions('RESOLVED', deadline, new Date(deadline.getTime()-1)), ['approve','dispute']);
  assert.deepEqual(guestActions('RESOLVED', deadline, deadline), ['newRequest']);
  assert.deepEqual(guestActions('RESOLVED', deadline, deadline, false), ['approve','newRequest']);
  assert.deepEqual(guestActions('CLOSED', deadline, deadline), ['newRequest']);
  assert.deepEqual(guestActions('OPEN', deadline, deadline), []);
});
test('wait and resume preserve the existing own-work policy, not supervisor transfer grants', () => {
  const member: PolicyMembership = { userId: 'a', hotelId: 'hotel-a', active: true, role: 'DEPARTMENT_STAFF', departmentId: 'technical', departmentScope: null };
  for (const action of ['requests.wait','requests.resume']) {
    assert.deepEqual(scopeFor(member, action), { hotelId: 'hotel-a', userId: 'a', responsibleUserId: 'a', departmentId: 'technical' });
    assert.equal(scopeFor({ ...member, active: false }, action), null);
    assert.equal(scopeFor({ ...member, role: 'SHIFT_SUPERVISOR' }, action), null);
  }
});
