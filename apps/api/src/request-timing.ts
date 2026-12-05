import type { Prisma, RequestPriority, RequestStatus } from '@prisma/client';
import type { RequestTiming, TimingCycle, TimingMetric } from '@tellboss/contracts';

type Db = Prisma.TransactionClient;
type TimingEvent = { type: string; occurredAt: Date };
export type TimingSource = {
  openedAt: Date; firstClaimedAt: Date | null; resolvedAt: Date | null; status: RequestStatus;
  priority: RequestPriority | null; claimTargetMinutes: number | null; resolutionTargetMinutes: number | null;
  excludeWaiting: boolean | null; hotel: { timeZone: string }; events: TimingEvent[];
};

// Capture once, inside the same transaction as opening; legacy rows stay null.
export async function snapshotTiming(db: Db, hotelId: string, categoryId: string) {
  const category = await db.category.findUniqueOrThrow({ where: { hotelId_id: { hotelId, id: categoryId } }, select: { priority: true } });
  const hotel = await db.hotel.findUniqueOrThrow({ where: { id: hotelId }, select: { escalationDelayMinutes: true, delayStageOneUserId: true, delayStageTwoUserId: true } });
  const rule = await db.categoryTimingPolicy.findUnique({ where: { hotelId_categoryId_priority: { hotelId, categoryId, priority: category.priority } } });
  return { priority: category.priority, escalationDelayMinutes: hotel.escalationDelayMinutes, delayRecipientsConfigured: true, delayStageOneUserId: hotel.delayStageOneUserId, delayStageTwoUserId: hotel.delayStageTwoUserId, claimTargetMinutes: rule?.claimTargetMinutes ?? null,
    resolutionTargetMinutes: rule?.resolutionTargetMinutes ?? null, excludeWaiting: rule?.excludeWaiting ?? false };
}

function metric(elapsedMs: number, minutes: number | null, state: TimingMetric['state']): TimingMetric {
  const targetMs = minutes === null ? null : minutes * 60000;
  return { elapsedMs, targetMs, state, result: targetMs === null ? 'NO_TARGET' : elapsedMs > targetMs ? 'EXCEEDED' : 'WITHIN_TARGET' };
}

const delta = (start: number, end: number) => Math.max(0, end - start);

export function calculateRequestTiming(row: TimingSource, now = new Date()): RequestTiming {
  const opened = row.openedAt.getTime();
  const asOf = Math.max(opened, now.getTime());
  const cycles: TimingCycle[] = [];
  let start: number | null = opened;
  let waitStart: number | null = null;
  let waiting = 0;
  let lastEnd = opened;

  function closeCycle(end: number, resolved: boolean) {
    if (start === null) return;
    const elapsed = delta(start, end);
    const paused = Math.min(elapsed, waiting + (waitStart === null ? 0 : delta(waitStart, end)));
    cycles.push({ startedAt: new Date(start).toISOString(), resolvedAt: resolved ? new Date(end).toISOString() : null,
      elapsedMs: elapsed, waitingMs: paused, countedMs: row.excludeWaiting ? elapsed - paused : elapsed });
    lastEnd = end; start = null; waiting = 0; waitStart = null;
  }

  // Event order is stable at equal timestamps, supplied by the scoped DB query.
  // Duplicate starts never double-count; an unmatched end has no duration.
  for (const event of [...row.events].sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime())) {
    const at = event.occurredAt.getTime();
    if (at < opened || at > asOf) continue;
    switch (event.type) {
      case 'DISPUTED':
        if (start === null) { start = at; waiting = 0; waitStart = null; }
        break;
      case 'WAIT_STARTED':
        if (start !== null && waitStart === null) waitStart = Math.max(start, at);
        break;
      case 'WAIT_ENDED':
        if (start !== null && waitStart !== null) { waiting += delta(waitStart, at); waitStart = null; }
        break;
      case 'RESOLVED':
        closeCycle(at, true);
        break;
    }
  }
  const finished = row.status === 'RESOLVED' || row.status === 'CLOSED';
  const paused = !finished && row.status === 'WAITING' && row.excludeWaiting === true;
  if (start !== null) {
    // Older rows keep their recorded resolution instant even if an old event
    // was unavailable; no current policy is applied retroactively.
    const end = finished && row.resolvedAt ? Math.max(start, Math.min(asOf, row.resolvedAt.getTime())) : asOf;
    closeCycle(end, finished);
  }
  const activeElapsedMs = cycles.reduce((sum, c) => sum + c.elapsedMs, 0);
  const waitingMs = cycles.reduce((sum, c) => sum + c.waitingMs, 0);
  const countedMs = cycles.reduce((sum, c) => sum + c.countedMs, 0);
  const firstClaim = delta(opened, row.firstClaimedAt ? Math.min(asOf, row.firstClaimedAt.getTime()) : asOf);
  return { timeZone: row.hotel.timeZone, evaluatedAt: now.toISOString(), priority: row.priority, excludeWaiting: row.excludeWaiting,
    totalElapsedMs: delta(opened, lastEnd), activeElapsedMs, waitingMs, cycles,
    firstClaim: metric(firstClaim, row.claimTargetMinutes, row.firstClaimedAt ? 'FINISHED' : 'RUNNING'),
    resolution: metric(countedMs, row.resolutionTargetMinutes, finished ? 'FINISHED' : paused ? 'PAUSED' : 'RUNNING') };
}
