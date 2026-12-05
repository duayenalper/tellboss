import { test } from 'node:test';
import assert from 'node:assert/strict';
import { delayCandidates, relevant, recipientEligible, retryState, type NotificationRequest } from '../src/notification-worker';
import type { PolicyMembership } from '../src/staff-policy';

const openedAt = new Date('2026-12-01T12:00:00Z');
const at = (ms: number) => new Date(openedAt.getTime() + ms);
const row: NotificationRequest = {
  id: 'r', hotelId: 'h', targetDepartmentId: 'd', responsibleUserId: null, status: 'OPEN', resolutionCycle: 0,
  openedAt, firstClaimedAt: null, resolvedAt: null, priority: 'NORMAL', claimTargetMinutes: 5, resolutionTargetMinutes: 10,
  excludeWaiting: true, escalationDelayMinutes: 5, delayRecipientsConfigured: false, delayStageOneUserId: null, delayStageTwoUserId: null, hotel: { timeZone: 'UTC' },
  targetDepartment: { id: 'd', name: 'Teknik', active: true, isReception: false },
  events: [{ id: 'open', type: 'OPENED', occurredAt: openedAt }],
};

test('strict target boundary, optional escalation and no-target policy', () => {
  assert.equal(delayCandidates(row, at(300000)).length, 0);
  const first = delayCandidates(row, at(300001));
  assert.equal(first.length, 1); assert.equal(first[0].kind, 'CLAIM_LATE'); assert.equal(first[0].stage, 1);
  assert.deepEqual(delayCandidates(row, at(600001)).map((j) => [j.kind, j.stage]), [['CLAIM_LATE',1],['CLAIM_LATE',2],['RESOLUTION_LATE',1]]);
  assert.equal(delayCandidates({ ...row, escalationDelayMinutes: null }, at(999999)).filter((j) => j.stage === 2).length, 0);
  assert.equal(delayCandidates({ ...row, claimTargetMinutes: null, resolutionTargetMinutes: null }, at(999999)).length, 0);
});

test('configured stages require explicit recipients and second threshold', () => {
  const configured = { ...row, delayRecipientsConfigured: true };
  assert.equal(delayCandidates(configured, at(999999)).length, 0);
  const first = { ...configured, delayStageOneUserId: 'shift' };
  assert.ok(delayCandidates(first, at(999999)).every(j => j.stage === 1 && j.targetUserId === 'shift'));
  const both = { ...first, delayStageTwoUserId: 'admin' };
  assert.ok(delayCandidates(both, at(999999)).some(j => j.stage === 2 && j.targetUserId === 'admin'));
});

test('paused clock and resolved or newly claimed job are re-evaluated; cycle changes key', () => {
  const waiting: NotificationRequest = { ...row, status: 'WAITING', firstClaimedAt: at(100000), events: [...row.events, { id: 'wait', type: 'WAIT_STARTED', occurredAt: at(200000) }] };
  assert.equal(delayCandidates(waiting, at(900000)).length, 0);
  const included = delayCandidates({ ...waiting, excludeWaiting: false }, at(900001));
  assert.deepEqual(included.map((j) => [j.kind,j.stage]), [['RESOLUTION_LATE',1],['RESOLUTION_LATE',2]]);
  const work = { kind: 'CLAIM_LATE' as const, period: 0, stage: 1, thresholdMs: 300000n, sourceEventId: null, targetDepartmentId: null, targetUserId: null };
  assert.equal(relevant(work, row, at(300001)), true);
  assert.equal(relevant(work, { ...row, status: 'IN_PROGRESS', firstClaimedAt: at(100000) }, at(300001)), false);
  assert.equal(relevant(work, { ...row, status: 'RESOLVED', resolvedAt: at(200000) }, at(900000)), false);
  const cycle = delayCandidates({ ...waiting, resolutionCycle: 1, excludeWaiting: false }, at(900001));
  assert.notEqual(cycle[0].dedupeKey, included[0].dedupeKey);
});

test('recipient and event currency use active hotel/department/owner scope', () => {
  const member: PolicyMembership = { userId: 'u', hotelId: 'h', active: true, role: 'DEPARTMENT_STAFF', departmentId: 'd', departmentScope: null };
  const event = { kind: 'OPENED' as const, period: null, stage: null, thresholdMs: null, sourceEventId: 'open', targetDepartmentId: 'd', targetUserId: null };
  assert.equal(relevant(event, row, at(1)), true);
  assert.equal(relevant(event, { ...row, events: [...row.events, { id: 'route', type: 'ROUTED', occurredAt: at(2) }] }, at(3)), false);
  assert.equal(recipientEligible(event, row, member), true);
  assert.equal(recipientEligible(event, row, { ...member, active: false }), false);
  assert.equal(recipientEligible(event, row, { ...member, departmentId: 'other' }), false);
  assert.equal(recipientEligible(event, row, { ...member, hotelId: 'other' }), false);
  assert.equal(recipientEligible({ ...event, kind: 'REASSIGNED', targetUserId: 'other' }, row, member), false);
  const alert = { ...event, kind: 'CLAIM_LATE' as const, stage: 1 };
  assert.equal(recipientEligible(alert, row, { ...member, role: 'SHIFT_SUPERVISOR' }), true);
  assert.equal(recipientEligible(alert, row, { ...member, role: 'HOTEL_ADMIN' }), false);
  assert.equal(recipientEligible({ ...alert, stage: 2 }, row, { ...member, role: 'HOTEL_ADMIN' }), true);
});

test('retry backoff is bounded and terminal after limit', () => {
  assert.deepEqual(retryState(1, openedAt, 'NO_RECIPIENT'), { attempts: 1, state: 'PENDING', nextAttemptAt: at(30000), lastError: 'NO_RECIPIENT' });
  assert.equal(retryState(2, openedAt, 'NO_RECIPIENT').nextAttemptAt.getTime(), at(60000).getTime());
  assert.equal(retryState(5, openedAt, 'NO_RECIPIENT').state, 'FAILED');
});
