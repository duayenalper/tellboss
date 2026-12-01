import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateRequestTiming, type TimingSource } from '../src/request-timing';
import { validTimeZone } from '../src/timing-policy.controller';

const date = (value: string) => new Date(value);
const openedAt = date('2026-12-01T23:50:00+03:00');
const firstClaimedAt = date('2026-12-01T23:55:00+03:00');
const resolvedAt = date('2026-12-02T00:20:00+03:00');
const event = (type: string, at: string) => ({ type, occurredAt: date(at) });
const source: TimingSource = {
  openedAt, firstClaimedAt, resolvedAt, status: 'RESOLVED', priority: 'NORMAL', claimTargetMinutes: 5,
  resolutionTargetMinutes: 20, excludeWaiting: true, hotel: { timeZone: 'Europe/Istanbul' },
  events: [event('WAIT_STARTED','2026-12-02T00:00:00+03:00'), event('WAIT_ENDED','2026-12-02T00:10:00+03:00'),
    event('REASSIGNED','2026-12-02T00:12:00+03:00'), { type: 'RESOLVED', occurredAt: resolvedAt }],
};
test('midnight, handover and exact 20:00 boundary: 5/30/20 or 30 minutes', () => {
  const now = date('2026-12-02T02:00:00+03:00');
  const excluded = calculateRequestTiming(source, now);
  assert.deepEqual(excluded.firstClaim, { elapsedMs: 300000, targetMs: 300000, state: 'FINISHED', result: 'WITHIN_TARGET' });
  assert.equal(excluded.totalElapsedMs, 1800000);
  assert.equal(excluded.waitingMs, 600000);
  assert.deepEqual(excluded.resolution, { elapsedMs: 1200000, targetMs: 1200000, state: 'FINISHED', result: 'WITHIN_TARGET' });
  const included = calculateRequestTiming({ ...source, excludeWaiting: false }, now);
  assert.equal(included.resolution.elapsedMs, 1800000);
  assert.equal(included.resolution.result, 'EXCEEDED');
  const late = new Date(resolvedAt.getTime()+1);
  assert.equal(calculateRequestTiming({ ...source, resolvedAt: late, events: [...source.events.slice(0,-1), { type: 'RESOLVED', occurredAt: late }] }, now).resolution.result, 'EXCEEDED');
});
test('open waiting interval and duplicate starts are counted once; claim keeps progressing only until first claim', () => {
  const now = date('2026-12-02T00:10:00+03:00');
  const waiting = calculateRequestTiming({ ...source, status: 'WAITING', resolvedAt: null, events: [
    source.events[0], event('WAIT_STARTED','2026-12-02T00:03:00+03:00'),
  ] }, now);
  assert.equal(waiting.waitingMs, 600000);
  assert.equal(waiting.resolution.elapsedMs, 600000);
  assert.equal(waiting.resolution.state, 'PAUSED');
  assert.equal(waiting.firstClaim.elapsedMs, 300000);
  const unclaimed = calculateRequestTiming({ ...source, status: 'OPEN', firstClaimedAt: null, resolvedAt: null, events: [] }, now);
  assert.equal(unclaimed.firstClaim.elapsedMs, 1200000);
  assert.equal(unclaimed.firstClaim.state, 'RUNNING');
});
test('dispute preserves first cycle and skips resolved-to-dispute guest response gap', () => {
  const dispute = event('DISPUTED','2026-12-02T01:00:00+03:00');
  const second = event('RESOLVED','2026-12-02T01:08:00+03:00');
  const result = calculateRequestTiming({ ...source, resolvedAt: second.occurredAt, status: 'CLOSED', events: [...source.events, dispute, second] }, date('2026-12-02T02:00:00+03:00'));
  assert.equal(result.cycles.length, 2);
  assert.equal(result.cycles[0].countedMs, 1200000);
  assert.equal(result.cycles[1].countedMs, 480000);
  assert.equal(result.resolution.elapsedMs, 1680000);
  assert.equal(result.activeElapsedMs, 2280000);
  assert.equal(result.totalElapsedMs, 4680000);
  assert.equal(result.firstClaim.elapsedMs, 300000);
});
test('legacy/unconfigured targets are independent and hotel timezone is validated', () => {
  const result = calculateRequestTiming({ ...source, priority: null, claimTargetMinutes: null, resolutionTargetMinutes: null, excludeWaiting: null }, resolvedAt);
  assert.equal(result.firstClaim.result, 'NO_TARGET');
  assert.equal(result.resolution.result, 'NO_TARGET');
  assert.equal(result.resolution.elapsedMs, 1800000);
  assert.equal(validTimeZone('Europe/Istanbul'), true);
  assert.equal(validTimeZone('UTC'), true);
  assert.equal(validTimeZone('not/a-zone'), false);
});
