import { deploymentIdentity, integerSetting } from './deployment';
import { HttpException, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { GuestTrackingView, GuestTrackingActionResult, StaffSuccess } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { StaffService } from './staff.service';
import { Prisma } from '@prisma/client';
import { createTracking, trackingReceipt } from './request-tracking';
import { snapshotTiming } from './request-timing';
import { resolveCategoryTarget, routingInputs } from './operation-routing';
import { eligibleForDepartment } from './staff-policy';
import { isToken, tokenHash } from './staff-credentials';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

const selected = { id: true, hotelId: true, roomId: true, categoryId: true, targetDepartmentId: true, language: true, version: true, resolutionCycle: true,
  category: { select: { name: true } }, hotel: { select: { timeZone: true } }, status: true, updatedAt: true, guestMessage: true, objectionDeadline: true, resolutionAutoClose: true } as const satisfies Prisma.RequestSelect;
type Tracked = Prisma.RequestGetPayload<{ select: typeof selected }>;
type Db = Prisma.TransactionClient;
type GuestAction = GuestTrackingView['actions'][number];

export function guestActions(status: Tracked['status'], deadline: Date | null, now: Date, autoClose = true): GuestAction[] {
  const overdue = deadline !== null && deadline <= now;
  if (status === 'RESOLVED') return overdue ? (autoClose ? ['newRequest'] : ['approve','newRequest']) : ['approve', 'dispute'];
  return status === 'CLOSED' && overdue ? ['newRequest'] : [];
}
function view(row: Tracked, now = new Date()): GuestTrackingView {
  return { category: row.category.name, timeZone: row.hotel.timeZone, status: row.status, updatedAt: row.updatedAt.toISOString(), guestMessage: row.guestMessage,
    decisionVersion: row.version, objectionDeadline: row.objectionDeadline?.toISOString() ?? null,
    autoCloseEnabled: row.objectionDeadline !== null && row.resolutionAutoClose !== false, actions: guestActions(row.status, row.objectionDeadline, now, row.resolutionAutoClose !== false) };
}

async function closeAuto(db: Db, row: Tracked, now: Date) {
  if (row.resolutionAutoClose === false) return false;
  const changed = await db.request.updateMany({ where: { id: row.id, hotelId: row.hotelId, version: row.version, status: 'RESOLVED', objectionDeadline: { lte: now } },
    data: { status: 'CLOSED', closedAt: now, responsibleUserId: null, updatedAt: now, version: { increment: 1 } } });
  if (changed.count === 1) await db.requestEvent.create({ data: { hotelId: row.hotelId, requestId: row.id, type: 'CLOSED_AUTO', occurredAt: now,
    decisionVersion: row.version, resolutionCycle: row.resolutionCycle, objectionDeadline: row.objectionDeadline } });
  return changed.count === 1;
}

@Injectable()
export class RequestTrackingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RequestTrackingService.name);
  private timer: ReturnType<typeof setInterval> | undefined;
  private running: Promise<void> | null = null;
  constructor(private readonly prisma: PrismaService, private readonly staff: StaffService) {}

  onModuleInit() {
    const tick = () => {
      if (!this.running) this.running = this.closeExpired().then(() => undefined).catch(() => {
        this.logger.warn('Otomatik kapanış çalışması tamamlanamadı; sonraki turda yeniden denenir.');
      }).finally(() => { this.running = null; });
    };
    this.timer = setInterval(tick, integerSetting('WORKER_INTERVAL_SECONDS', 30) * 1000);
    this.timer.unref();
    tick();
  }
  async onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    await this.running;
  }

  private async transaction<T>(fn: (db: Db) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 4; attempt++) {
      try { return await this.prisma.$transaction(fn, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 10000 }); }
      catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2034', 'P2002'].includes(error.code)) continue;
        throw error;
      }
    }
    return fail('DATABASE_UNAVAILABLE', 503);
  }

  async closeExpired(): Promise<number> {
    const due = await this.prisma.request.findMany({ where: { hotel: { accessEndedAt: null }, status: 'RESOLVED', objectionDeadline: { lte: new Date() }, OR: [{ resolutionAutoClose: null }, { resolutionAutoClose: true }] },
      select: { id: true, hotelId: true }, orderBy: { objectionDeadline: 'asc' }, take: 100 });
    let closed = 0;
    for (const candidate of due) {
      if (await this.transaction(async (db) => {
        const row = await db.request.findFirst({ where: { id: candidate.id, hotelId: candidate.hotelId, hotel: { accessEndedAt: null } }, select: selected });
        return row ? closeAuto(db, row, new Date()) : false;
      })) closed++;
    }
    await this.prisma.workerHeartbeat.upsert({ where: { name: 'auto-close' }, create: { name: 'auto-close', release: deploymentIdentity().release }, update: { release: deploymentIdentity().release, lastSuccessAt: new Date() } });
    return closed;
  }

  private async tracked(db: Db, key: unknown) {
    if (!isToken(key)) fail('TRACKING_UNAVAILABLE', 404);
    const record = await db.requestTracking.findUnique({
      where: { keyHash: tokenHash(key), revokedAt: null, request: { hotel: { accessEndedAt: null } }, expiresAt: { gt: new Date() } },
      select: { request: { select: selected } },
    });
    if (!record) fail('TRACKING_UNAVAILABLE', 404);
    return record.request;
  }

  async read(value: unknown): Promise<GuestTrackingView> {
    const key = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).key : undefined;
    return view(await this.tracked(this.prisma, key));
  }

  async act(value: unknown): Promise<GuestTrackingActionResult> {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const action = input.action;
    const expected = input.expectedVersion;
    const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
    if ((action !== 'approve' && action !== 'dispute' && action !== 'newRequest') || typeof expected !== 'number' ||
        !Number.isSafeInteger(expected) || expected < 0 || (action !== 'approve' && (!reason || reason.length > 500 || reason.includes('\u0000')))) fail('INVALID_INPUT', 400);
    return this.transaction(async (db) => {
      let row = await this.tracked(db, input.key);
      const now = new Date();
      const where = { hotelId: row.hotelId, id: row.id };
      const latest = () => db.request.findFirstOrThrow({ where, select: selected });
      const result = (outcome: GuestTrackingActionResult['outcome'], r: Tracked, newTracking: GuestTrackingActionResult['newTracking'] = null): GuestTrackingActionResult =>
        ({ outcome, view: view(r, now), newTracking });

      if (action === 'newRequest') {
        const existing = await db.request.findUnique({ where: { hotelId_previousRequestId: { hotelId: row.hotelId, previousRequestId: row.id } },
          select: { id: true, tracking: true } });
        if (existing) return result('ALREADY_APPLIED', row, trackingReceipt(existing.tracking, row.hotelId, existing.id));
      }
      if (row.version !== expected) return result('STALE', row);
      if (!guestActions(row.status, row.objectionDeadline, now, row.resolutionAutoClose !== false).includes(action)) {
        if (row.status === 'RESOLVED' && row.objectionDeadline && row.objectionDeadline <= now) {
          await closeAuto(db, row, now); row = await latest();
        }
        return result('STALE', row);
      }
      if (action === 'newRequest') {
        if (row.status === 'RESOLVED') { await closeAuto(db, row, now); row = await latest(); }
        if (row.status !== 'CLOSED' && !(row.status === 'RESOLVED' && row.resolutionAutoClose === false && row.objectionDeadline && row.objectionDeadline <= now)) return result('STALE', row);
        const room = await db.room.findFirst({ where: { hotelId: row.hotelId, id: row.roomId, active: true }, select: { id: true } });
        if (!room) fail('ROOM_UNAVAILABLE', 409);
        const category = await db.category.findFirst({ where: { hotelId: row.hotelId, id: row.categoryId, active: true }, select: { id: true } });
        if (!category) fail('CATEGORY_UNAVAILABLE', 409);
        const target = await resolveCategoryTarget(db, row.hotelId, row.categoryId);
        if (!target.departmentId || (target.kind !== 'PRIMARY' && target.kind !== 'FALLBACK')) fail('TARGET_UNAVAILABLE', 409);
        const timing = await snapshotTiming(db, row.hotelId, row.categoryId);
        const child = await db.request.create({ data: { hotelId: row.hotelId, roomId: row.roomId, categoryId: row.categoryId, targetDepartmentId: target.departmentId,
          previousRequestId: row.id, ...timing, requestKeyHash: tokenHash('followup:' + row.id), channel: 'TRACKING', language: row.language,
          note: reason, status: 'OPEN', openedAt: now, updatedAt: now }, select: { id: true } });
        await db.requestEvent.create({ data: { hotelId: row.hotelId, requestId: child.id, type: 'OPENED', occurredAt: now } });
        const tracking = createTracking(row.hotelId, child.id, now);
        await db.requestTracking.create({ data: { hotelId: row.hotelId, requestId: child.id, keyHash: tracking.keyHash, encryptedKey: tracking.encryptedKey, expiresAt: tracking.expiresAt } });
        return result('APPLIED', row, { key: tracking.key, expiresAt: tracking.expiresAt.toISOString() });
      }
      // Keep the last valid queue; if it was retired, use a current active target
      // or the same hotel's reception fallback rather than reopening into a dead queue.
      let targetDepartmentId = row.targetDepartmentId;
      if (action === 'dispute') {
        const { departments, members } = await routingInputs(db, row.hotelId);
        const current = departments.find(d => d.id === targetDepartmentId);
        if (!current || !members.some(m => eligibleForDepartment(m, current))) {
          const route = await resolveCategoryTarget(db, row.hotelId, row.categoryId);
          const fallback = route.departmentId ?? departments.find(d => d.isReception && members.some(m => eligibleForDepartment(m, d)))?.id;
          if (fallback) targetDepartmentId = fallback;
          else if (!current) fail('TARGET_UNAVAILABLE', 409);
          // An existing active queue remains available to supervisors for an
          // existing dispute even when it temporarily has no eligible worker.
        }
      }
      const changed = await db.request.updateMany({ where: { ...where, version: expected, status: 'RESOLVED', OR: [{ objectionDeadline: null }, { objectionDeadline: { gt: now } }, ...(action === 'approve' ? [{ resolutionAutoClose: false }] : [])] },
        data: action === 'approve' ? { status: 'CLOSED', closedAt: now, responsibleUserId: null, updatedAt: now, version: { increment: 1 } } :
          { status: 'OPEN', targetDepartmentId, responsibleUserId: null, resolvedAt: null, objectionDeadline: null, resolutionAutoClose: null, guestMessage: null, internalNote: null,
            resolutionCycle: { increment: 1 }, updatedAt: now, version: { increment: 1 } } });
      if (changed.count === 1) await db.requestEvent.create({ data: { hotelId: row.hotelId, requestId: row.id, type: action === 'approve' ? 'CLOSED_APPROVED' : 'DISPUTED',
        occurredAt: now, decisionVersion: expected, resolutionCycle: row.resolutionCycle, reason: action === 'dispute' ? reason : null, objectionDeadline: row.objectionDeadline, ...(action === 'dispute' ? { fromDepartmentId: row.targetDepartmentId, toDepartmentId: targetDepartmentId } : {}) } });
      return result(changed.count === 1 ? 'APPLIED' : 'STALE', await latest());
    });
  }

  async revoke(authorization: string | undefined, requestId: string, value: unknown): Promise<StaffSuccess> {
    const hotelId = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).hotelId : undefined;
    if (typeof hotelId !== 'string' || !hotelId || hotelId.length > 128 || !requestId || requestId.length > 128) fail('INVALID_INPUT', 400);
    return this.staff.withScope(authorization, 'requests.tracking.revoke', hotelId, async (db, scope) => {
      const where = { hotelId: scope.hotelId, requestId };
      const record = await db.requestTracking.findUnique({ where: { hotelId_requestId: where }, select: { revokedAt: true } });
      if (!record) fail('TRACKING_NOT_FOUND', 404);
      await db.requestTracking.updateMany({ where: { ...where, revokedAt: null }, data: { revokedAt: new Date() } });
      return { ok: true as const };
    });
  }
}
