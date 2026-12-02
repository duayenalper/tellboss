import { test } from 'node:test';
import assert from 'node:assert/strict';
import { permissionsFor, scopeFor, type PolicyMembership } from '../src/staff-policy';

const admin: PolicyMembership = {
  userId: 'person-a', hotelId: 'hotel-a', role: 'HOTEL_ADMIN', active: true, departmentScope: null, departmentId: null,
};

test('active hotel membership determines current management permissions', () => {
  assert.deepEqual(permissionsFor(admin), [
    'invitations.read', 'invitations.create', 'invitations.renew', 'memberships.read', 'memberships.deactivate', 'operations.manage', 'requests.read', 'reports.read', 'export.read',
  ]);
  assert.equal(scopeFor(admin, 'memberships.deactivate')?.hotelId, 'hotel-a');
  const other: PolicyMembership = { ...admin, hotelId: 'hotel-b', role: 'RECEPTION' };
  assert.deepEqual(permissionsFor(other), ['requests.read', 'requests.claim', 'requests.resolve', 'requests.openReception']);
  assert.equal(scopeFor(other, 'requests.read')?.hotelId, 'hotel-b');
  assert.equal(scopeFor({ ...admin, active: false }, 'memberships.read'), null);
  assert.equal(scopeFor(admin, 'unrecognized.action'), null);
});

test('department and ownership restrictions are explicit, missing department denies', () => {
  const staff: PolicyMembership = { ...admin, role: 'DEPARTMENT_STAFF', departmentScope: 'Teknik servis', departmentId: 'technical' };
  assert.deepEqual(scopeFor(staff, 'requests.read'), { hotelId: 'hotel-a', userId: 'person-a', departmentId: 'technical' });
  assert.deepEqual(scopeFor(staff, 'requests.claim'), {
    hotelId: 'hotel-a', userId: 'person-a', departmentId: 'technical', responsibleUserId: null, requireOpen: true,
  });
  assert.equal(scopeFor(staff, 'requests.resolve')?.responsibleUserId, 'person-a');
  assert.equal(scopeFor({ ...staff, departmentScope: 'Teknik servis', departmentId: null }, 'requests.read'), null);
  assert.equal(scopeFor(staff, 'invitations.read'), null);
});

test('supervisor, reception and manager do not inherit incompatible operational actions', () => {
  const supervisor: PolicyMembership = { ...admin, role: 'SHIFT_SUPERVISOR' };
  const receptionist: PolicyMembership = { ...admin, role: 'RECEPTION' };
  assert.equal(scopeFor(supervisor, 'requests.route')?.hotelId, 'hotel-a');
  assert.equal(scopeFor(supervisor, 'requests.claim'), null);
  assert.equal(scopeFor(receptionist, 'requests.claim')?.queueKind, 'RECEPTION');
  assert.equal(scopeFor(receptionist, 'requests.route'), null);
  assert.equal(scopeFor(admin, 'requests.resolve'), null);
  assert.equal(scopeFor(admin, 'export.read')?.hotelId, 'hotel-a');
  assert.equal(scopeFor(receptionist, 'export.read'), null);
});
