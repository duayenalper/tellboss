import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createTracking, trackingActive, trackingLifetimeMs, trackingReceipt } from '../src/request-tracking';
import { scopeFor, type PolicyMembership } from '../src/staff-policy';

test('tracking keys are independent and replay returns the same key only while valid', () => {
  const oldKey = process.env.ROOM_QR_ENCRYPTION_KEY;
  const oldTtl = process.env.GUEST_TRACKING_TTL_HOURS;
  try {
    process.env.ROOM_QR_ENCRYPTION_KEY = randomBytes(32).toString('hex');
    process.env.GUEST_TRACKING_TTL_HOURS = '2';
    const now = new Date();
    const first = createTracking('hotel-a', 'request-a', now);
    const second = createTracking('hotel-a', 'request-b', now);
    assert.notEqual(first.key, second.key);
    assert.notEqual(first.encryptedKey, first.key);
    assert.equal(first.expiresAt.getTime() - now.getTime(), 7200000);
    const record = { ...first, revokedAt: null };
    assert.deepEqual(trackingReceipt(record, 'hotel-a', 'request-a'), { key: first.key, expiresAt: first.expiresAt.toISOString() });
    assert.throws(() => trackingReceipt(record, 'hotel-b', 'request-a'));
    assert.throws(() => trackingReceipt(record, 'hotel-a', 'request-b'));
    assert.equal(trackingActive(record, first.expiresAt), false);
    assert.equal(trackingReceipt({ ...record, expiresAt: new Date(0) }, 'hotel-a', 'request-a'), null);
    assert.equal(trackingReceipt({ ...record, revokedAt: now }, 'hotel-a', 'request-a'), null);
    assert.equal(trackingReceipt(null, 'hotel-a', 'request-a'), null);
    delete process.env.GUEST_TRACKING_TTL_HOURS;
    assert.equal(trackingLifetimeMs(), 168 * 3600000);
    process.env.GUEST_TRACKING_TTL_HOURS = '0';
    assert.throws(trackingLifetimeMs);
  } finally {
    if (oldKey === undefined) delete process.env.ROOM_QR_ENCRYPTION_KEY; else process.env.ROOM_QR_ENCRYPTION_KEY = oldKey;
    if (oldTtl === undefined) delete process.env.GUEST_TRACKING_TTL_HOURS; else process.env.GUEST_TRACKING_TTL_HOURS = oldTtl;
  }
});

test('only an active hotel administrator may revoke tracking access', () => {
  const admin: PolicyMembership = { userId: 'a', hotelId: 'hotel-a', active: true, role: 'HOTEL_ADMIN', departmentId: null, departmentScope: null };
  assert.equal(scopeFor(admin, 'requests.tracking.revoke')?.hotelId, 'hotel-a');
  assert.equal(scopeFor({ ...admin, active: false }, 'requests.tracking.revoke'), null);
  for (const role of ['RECEPTION', 'SHIFT_SUPERVISOR', 'DEPARTMENT_STAFF'] as const) {
    assert.equal(scopeFor({ ...admin, role }, 'requests.tracking.revoke'), null);
  }
});
