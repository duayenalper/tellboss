import { deploymentIdentity, integerSetting } from './deployment';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma, type NotificationJob, type NotificationKind } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { calculateRequestTiming } from './request-timing';
import { scopeFor, type PolicyMembership } from './staff-policy';
import { eligibleForDepartment } from './request-queue.service';

const triggerTypes = ['OPENED', 'ROUTED', 'REASSIGNED', 'DISPUTED'] as const;
const timingTypes = ['WAIT_STARTED', 'WAIT_ENDED', 'RESOLVED', 'DISPUTED'] as const;
export const notificationRequestSelect = {
  id: true, hotelId: true, targetDepartmentId: true, responsibleUserId: true, status: true, resolutionCycle: true,
  openedAt: true, firstClaimedAt: true, resolvedAt: true, priority: true, claimTargetMinutes: true, resolutionTargetMinutes: true,
  excludeWaiting: true, escalationDelayMinutes: true, delayRecipientsConfigured: true, delayStageOneUserId: true, delayStageTwoUserId: true, hotel: { select: { timeZone: true } },
  targetDepartment: { select: { id: true, name: true, active: true, isReception: true } },
  events: { where: { type: { in: [...triggerTypes, ...timingTypes] } },
    orderBy: [{ occurredAt: 'asc' }, { decisionVersion: { sort: 'asc', nulls: 'first' } }, { id: 'asc' }],
    select: { id: true, type: true, occurredAt: true } },
} as const satisfies Prisma.RequestSelect;
export type NotificationRequest = Prisma.RequestGetPayload<{ select: typeof notificationRequestSelect }>;
type Db = Prisma.TransactionClient;
type Work = Pick<NotificationJob, 'kind' | 'period' | 'stage' | 'thresholdMs' | 'sourceEventId' | 'targetDepartmentId' | 'targetUserId'>;

const isOpen = (row: NotificationRequest) => ['OPEN', 'IN_PROGRESS', 'WAITING'].includes(row.status);
export const isDelay = (kind: NotificationKind) => kind === 'CLAIM_LATE' || kind === 'RESOLUTION_LATE';

export function delayCandidates(row: NotificationRequest, now: Date): Prisma.NotificationJobCreateManyInput[] {
  if (!isOpen(row)) return [];
  const timing = calculateRequestTiming(row, now);
  const entries = [
    { kind: 'CLAIM_LATE' as const, metric: timing.firstClaim, period: 0 },
    { kind: 'RESOLUTION_LATE' as const, metric: timing.resolution, period: row.resolutionCycle },
  ];
  const jobs: Prisma.NotificationJobCreateManyInput[] = [];
  for (const { kind, metric, period } of entries) {
    if (metric.targetMs === null || metric.state === 'FINISHED' || metric.result !== 'EXCEEDED') continue;
    const thresholds: { stage: number; ms: number; userId: string | null }[] = [];
    if (!row.delayRecipientsConfigured || row.delayStageOneUserId) thresholds.push({ stage: 1, ms: metric.targetMs, userId: row.delayStageOneUserId });
    if (row.escalationDelayMinutes !== null && (!row.delayRecipientsConfigured || (row.delayStageOneUserId && row.delayStageTwoUserId)))
      thresholds.push({ stage: 2, ms: metric.targetMs + row.escalationDelayMinutes * 60000, userId: row.delayStageTwoUserId });
    for (const { stage, ms, userId } of thresholds) {
      if (metric.elapsedMs <= ms) continue;
      jobs.push({ hotelId: row.hotelId, requestId: row.id, kind, period, stage, thresholdMs: BigInt(ms), targetUserId: userId,
        dedupeKey: 'delay:' + kind + ':' + period + ':' + stage + ':' + ms });
    }
  }
  return jobs;
}

export function relevant(work: Work, row: NotificationRequest, now: Date): boolean {
  if (!isOpen(row)) return false;
  if (isDelay(work.kind)) {
    return delayCandidates(row, now).some((candidate) => candidate.kind === work.kind && candidate.period === work.period &&
      candidate.stage === work.stage && candidate.thresholdMs === work.thresholdMs);
  }
  // A later route/reassignment/reopen supersedes an earlier pending signal.
  const last = row.events.filter((event) => (triggerTypes as readonly string[]).includes(event.type)).at(-1);
  return last?.id === work.sourceEventId && row.targetDepartmentId === work.targetDepartmentId &&
    (work.targetUserId === null || row.responsibleUserId === work.targetUserId);
}

export function recipientEligible(work: Work, row: NotificationRequest, member: PolicyMembership): boolean {
  const read = scopeFor(member, 'requests.read');
  if (!read || read.hotelId !== row.hotelId || (read.departmentId && read.departmentId !== row.targetDepartmentId)) return false;
  if (isDelay(work.kind)) return (!row.delayRecipientsConfigured || work.targetUserId === member.userId) && (work.stage === 1 ? member.role === 'SHIFT_SUPERVISOR' : member.role === 'HOTEL_ADMIN');
  if (work.targetUserId !== null && member.userId !== work.targetUserId) return false;
  return eligibleForDepartment(member, row.targetDepartment);
}

const MAX_ATTEMPTS = 5;
export function retryState(attempt: number, now: Date, error: string) {
  return { attempts: attempt, state: attempt >= MAX_ATTEMPTS ? 'FAILED' as const : 'PENDING' as const,
    nextAttemptAt: new Date(now.getTime() + Math.min(300, 30 * 2 ** (Math.max(0, attempt - 1))) * 1000), lastError: error };
}

@Injectable()
export class NotificationWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationWorker.name);
  private timer?: ReturnType<typeof setInterval>;
  private running: Promise<void> | null = null;
  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const tick = () => {
      if (!this.running) this.running = this.runOnce().then(() => undefined).catch(() => {
        this.logger.warn('Bildirim turu tamamlanamadı; sonraki turda yeniden denenir.');
      }).finally(() => { this.running = null; });
    };
    this.timer = setInterval(tick, integerSetting('WORKER_INTERVAL_SECONDS', 30) * 1000); this.timer.unref(); tick();
  }
  async onModuleDestroy() { if (this.timer) clearInterval(this.timer); await this.running; }

  private async transaction<T>(fn: (db: Db) => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try { return await this.prisma.$transaction(fn, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 10000 }); }
      catch (error) {
        if (attempt < 3 && error instanceof Prisma.PrismaClientKnownRequestError && ['P2034', 'P2002'].includes(error.code)) continue;
        throw error;
      }
    }
  }

  async materializeEvents() {
    await this.transaction(async db=>{
    const events = await db.requestEvent.findMany({ where: { type: { in: [...triggerTypes] }, notificationJob: null, request: { hotel: { accessEndedAt: null } } },
      orderBy: [{ occurredAt: 'asc' }, { id: 'asc' }], take: 200,
      select: { id: true, hotelId: true, requestId: true, type: true, toDepartmentId: true, toResponsibleUserId: true,
        request: { select: { targetDepartmentId: true } } } });
    if (events.length) await db.notificationJob.createMany({ skipDuplicates: true, data: events.map((event) => ({
      hotelId: event.hotelId, requestId: event.requestId, sourceEventId: event.id, dedupeKey: 'event:' + event.id,
      kind: event.type as NotificationKind, targetDepartmentId: event.toDepartmentId ?? event.request.targetDepartmentId,
      targetUserId: event.type === 'REASSIGNED' || event.type === 'ROUTED' ? event.toResponsibleUserId : null,
    })) });
    });
  }

  async materializeDelays() {
    const fence = await this.prisma.recoveryFence.findUnique({ where: { id: 1 } });
    let cursor: string | undefined;
    for (;;) {
      const rows = await this.transaction(async db=>{
      const page = await db.request.findMany({
        where: { hotel: { accessEndedAt: null }, status: { in: ['OPEN', 'IN_PROGRESS', 'WAITING'] }, OR: [{ claimTargetMinutes: { not: null } }, { resolutionTargetMinutes: { not: null } }] },
        orderBy: { id: 'asc' }, take: 100, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}), select: notificationRequestSelect,
      });
      const now = new Date();
      const hotelIds = [...new Set(page.map(row => row.hotelId))];
      const members = await db.membership.findMany({ where: { hotelId: { in: hotelIds }, active: true, user: { email: { not: null }, passwordHash: { not: null } } },
        select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true } });
      const jobs = page.flatMap((row) => delayCandidates(row, now).filter(job =>
        (!row.delayRecipientsConfigured || members.some(m => m.hotelId === row.hotelId && m.userId === job.targetUserId && (job.stage === 1 ? m.role === 'SHIFT_SUPERVISOR' : m.role === 'HOTEL_ADMIN') && scopeFor(m, 'requests.read'))) &&
        ( !fence || row.openedAt > fence.restoredAt || (job.kind === 'RESOLUTION_LATE' && row.events.some(e => e.type === 'DISPUTED' && e.occurredAt > fence.restoredAt)))));
      if (jobs.length) await db.notificationJob.createMany({ data: jobs, skipDuplicates: true });
      return page;
      });
      if (rows.length < 100) break;
      cursor = rows.at(-1)!.id;
    }
  }

  async deliver(candidate: { id: string; attempts: number }) {
    try {
      await this.transaction(async (db) => {
        const job = await db.notificationJob.findUnique({ where: { id: candidate.id }, include: { request: { select: notificationRequestSelect } } });
        const now = new Date();
        if (!job || job.state !== 'PENDING' || job.nextAttemptAt > now) return;
        const where = { id: job.id, state: 'PENDING' as const, attempts: job.attempts };
        if (await db.hotel.findFirst({where:{id:job.hotelId,accessEndedAt:{not:null}}}) || !relevant(job, job.request, now)) {
          await db.notificationJob.updateMany({ where, data: { state: 'CANCELLED', lastError: 'NO_LONGER_RELEVANT' } });
          return;
        }
        const members = await db.membership.findMany({ where: { hotelId: job.hotelId, active: true, user: { email: { not: null }, passwordHash: { not: null } } },
          select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true } });
        const recipients = members.filter((member) => recipientEligible(job, job.request, member));
        if (!recipients.length) {
          await db.notificationJob.updateMany({ where, data: retryState(job.attempts + 1, now, 'NO_RECIPIENT') });
          return;
        }
        // Atomic state + durable inbox rows. A failed insert rolls back delivery.
        const changed = await db.notificationJob.updateMany({ where, data: { state: 'DELIVERED', attempts: { increment: 1 }, deliveredAt: now, lastError: null } });
        if (changed.count !== 1) return;
        await db.notificationInbox.createMany({ skipDuplicates: true, data: recipients.map((member) => ({ hotelId: job.hotelId, jobId: job.id, recipientUserId: member.userId, deliveredAt: now })) });
      });
    } catch (error) {
      const permanent = error instanceof Prisma.PrismaClientKnownRequestError && ['P2003','P2011','P2025'].includes(error.code);
      // If the DB itself is unavailable this update can also fail; the durable
      // pending job remains discoverable on the next successful worker pass.
      await this.prisma.notificationJob.updateMany({
        where: { id: candidate.id, state: 'PENDING', attempts: candidate.attempts },
        data: permanent ? { state: 'FAILED', attempts: { increment: 1 }, lastError: 'DELIVERY_PERMANENT_ERROR' } : retryState(candidate.attempts + 1, new Date(), 'DELIVERY_TEMPORARY_ERROR'),
      });
    }
  }

  async runOnce() {
    const fence=await this.prisma.recoveryFence.findUnique({where:{id:1}});
    if(fence&&!fence.accessReconciledAt)return;
    await this.materializeEvents();
    await this.materializeDelays();
    const jobs = await this.prisma.notificationJob.findMany({ where: { state: 'PENDING', nextAttemptAt: { lte: new Date() } },
      orderBy: [{ nextAttemptAt: 'asc' }, { createdAt: 'asc' }, { stage: { sort: 'asc', nulls: 'first' } }, { id: 'asc' }], take: 200,
      select: { id: true, attempts: true } });
    for (const job of jobs) await this.deliver(job);
    await this.prisma.workerHeartbeat.upsert({ where: { name: 'notifications' }, create: { name: 'notifications', release: deploymentIdentity().release }, update: { release: deploymentIdentity().release, lastSuccessAt: new Date() } });
  }
}
