import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { StaffRequestRow } from '@tellboss/contracts';
import { localDay, validDay, countMembership } from '../src/manager.controller';

test('hotel local day uses real calendar boundaries, including DST', () => {
  assert.equal(localDay(new Date('2026-12-01T21:00:00Z'),'Europe/Istanbul'),'2026-12-02');
  assert.equal(localDay(new Date('2026-03-08T04:59:59Z'),'America/New_York'),'2026-03-07');
  assert.equal(localDay(new Date('2026-03-08T05:00:00Z'),'America/New_York'),'2026-03-08');
  assert.equal(validDay('2026-02-30'),false);assert.equal(validDay('2026-12-01'),true);
});
test('old active delay is included in instant counts, not today openings; two exceeded targets count once',()=>{
  const r={status:'IN_PROGRESS',openedAt:'2026-12-01T10:00:00Z',timing:{
    firstClaim:{state:'FINISHED',result:'EXCEEDED'},resolution:{state:'RUNNING',result:'EXCEEDED'},
  }} as StaffRequestRow;
  assert.deepEqual(countMembership(r,'2026-12-02','Europe/Istanbul'),['open','late']);
  assert.deepEqual(countMembership({...r,status:'RESOLVED'},'2026-12-02','Europe/Istanbul'),[]);
  assert.deepEqual(countMembership({...r,status:'OPEN',timing:{...r.timing,firstClaim:{...r.timing.firstClaim,state:'RUNNING'}}},'2026-12-01','Europe/Istanbul'),['open','late','opened']);
});
