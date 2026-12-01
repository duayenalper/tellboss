import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpException } from '@nestjs/common';
import type { StaffRequestRow } from '@tellboss/contracts';
import { parseReceptionInput } from '../src/reception.controller';
import { parseOpeningIntent } from '../src/guest-request.service';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';
import { queueViews, exceededTargets } from '../../web/app/staff/requests/queue-views';

const input = { hotelId: 'hotel-a', roomId: 'room-a', categoryId: 'category-a', channel: 'PHONE', language: 'tr', note: '  Klima ', requestKey: 'a'.repeat(32) };
test('reception accepts only phone/in-person, normalizes contents, and separates key from QR', () => {
  const parsed = parseReceptionInput(input);
  assert.equal(parsed.note, 'Klima');
  assert.equal(parsed.channel, 'PHONE');
  assert.equal(parsed.requestKeyHash, parseReceptionInput(input).requestKeyHash);
  assert.notEqual(parsed.requestKeyHash, parseOpeningIntent(input).requestKeyHash);
  assert.equal(parseReceptionInput({ ...input, channel: 'IN_PERSON' }).channel, 'IN_PERSON');
  for (const invalid of [{ ...input, channel: 'QR' }, { ...input, roomId: '' }, { ...input, requestKey: 'bad' }])
    assert.throws(() => parseReceptionInput(invalid), (e) => e instanceof HttpException && e.getStatus() === 400);
});
test('only active reception membership opens room requests', () => {
  const member: PolicyMembership = { hotelId: 'hotel-a', userId: 'person-a', role: 'RECEPTION', active: true, departmentId: null, departmentScope: null };
  assert.equal(scopeFor(member, 'requests.openReception')?.hotelId, 'hotel-a');
  for (const role of ['HOTEL_ADMIN','SHIFT_SUPERVISOR','DEPARTMENT_STAFF'] as const) assert.equal(scopeFor({ ...member, role }, 'requests.openReception'), null);
  assert.equal(scopeFor({ ...member, active: false }, 'requests.openReception'), null);
});
test('work tabs share the same rows, exclude finished targets and preserve waiting ownership', () => {
  const base: StaffRequestRow = {
    id: 'a', room: '304', category: 'Klima', department: 'Teknik', status: 'OPEN', responsible: null, responsibleUserId: null,
    openedAt: '2026-12-01T12:00:00Z', firstClaimedAt: null, resolvedAt: null, canClaim: true, channel: 'PHONE',
    waitingReason: null, lastHandover: null, openedByName: 'Resepsiyon',
    timing: { timeZone: 'UTC', evaluatedAt: '2026-12-01T12:05:00Z', priority: 'NORMAL', excludeWaiting: false, totalElapsedMs: 300000,
      activeElapsedMs: 300000, waitingMs: 0, firstClaim: { elapsedMs: 300000, targetMs: 60000, state: 'RUNNING', result: 'EXCEEDED' },
      resolution: { elapsedMs: 300000, targetMs: 300000, state: 'RUNNING', result: 'WITHIN_TARGET' }, cycles: [] },
  };
  const waiting = { ...base, id: 'b', status: 'WAITING' as const, responsible: 'B', responsibleUserId: 'b', canClaim: false,
    timing: { ...base.timing, firstClaim: { ...base.timing.firstClaim, state: 'FINISHED' as const } } };
  const resolved = { ...base, id: 'c', status: 'RESOLVED' as const, responsibleUserId: 'b' };
  const late = { ...waiting, id: 'd', timing: { ...waiting.timing, resolution: { ...waiting.timing.resolution, result: 'EXCEEDED' as const } } };
  const views = queueViews([base,waiting,resolved,late], 'b');
  assert.deepEqual(views.waiting.map(r => r.id), ['a']);
  assert.deepEqual(views.mine.map(r => r.id), ['b','d']);
  assert.deepEqual(views.late.map(r => r.id), ['a','d']);
  assert.deepEqual(exceededTargets(late), ['Çözüm']);
  assert.equal(queueViews([waiting], 'a').mine.length, 0);
});
