import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import type { NotificationPolicy, NotificationSnapshot, StaffSuccess } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { requestBoundary } from './request-queue.service';
import { notificationRequestSelect, relevant, recipientEligible } from './notification-worker';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }
const validId = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 128;
async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (error) {
    if (error instanceof HttpException) throw error;
    return fail('DATABASE_UNAVAILABLE', 503);
  }
}
@Controller('staff')
export class NotificationsController {
  constructor(private readonly staff: StaffService) {}
  @Header('Cache-Control', 'no-store')
  @Get('notifications')
  list(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string): Promise<NotificationSnapshot> {
    if (!validId(hotelId)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'requests.read', hotelId, async (db, scope) => {
      const member = await db.membership.findUniqueOrThrow({ where: { userId_hotelId: { userId: scope.userId, hotelId: scope.hotelId } },
        select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true } });
      const hotel = await db.hotel.findUniqueOrThrow({ where: { id: scope.hotelId }, select: { timeZone: true } });
      const now = new Date();
      const inboxScope = { hotelId: scope.hotelId, recipientUserId: scope.userId };
      const include = { job: { include: { request: { select: notificationRequestSelect } } } } as const;
      const [recent, currentDelays] = await Promise.all([
        db.notificationInbox.findMany({ where: { ...inboxScope, job: { request: requestBoundary(scope) } },
          orderBy: [{ deliveredAt: 'desc' }, { id: 'desc' }], take: 200, include }),
        db.notificationInbox.findMany({ where: { ...inboxScope, job: { kind: { in: ['CLAIM_LATE','RESOLUTION_LATE'] },
          request: { ...requestBoundary(scope), status: { in: ['OPEN','IN_PROGRESS','WAITING'] } } } },
          orderBy: [{ deliveredAt: 'desc' }, { id: 'desc' }], include }),
      ]);
      const inbox = [...new Map([...currentDelays.filter((item) => relevant(item.job, item.job.request, now)), ...recent].map((item) => [item.id, item])).values()];
      // Monitor is hotel-wide only for manager/supervisor, not reception or department personnel.
      const monitor = member.role === 'HOTEL_ADMIN' || member.role === 'SHIFT_SUPERVISOR';
      const jobs = monitor ? (await Promise.all([
        db.notificationJob.findMany({ where: { hotelId: scope.hotelId, request: requestBoundary(scope), state: 'PENDING' },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 100, include: { request: { select: notificationRequestSelect } } }),
        db.notificationJob.findMany({ where: { hotelId: scope.hotelId, request: requestBoundary(scope), state: 'FAILED' },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 100, include: { request: { select: notificationRequestSelect } } }),
        db.notificationJob.findMany({ where: { hotelId: scope.hotelId, request: requestBoundary(scope), state: { in: ['DELIVERED','CANCELLED'] } },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 100, include: { request: { select: notificationRequestSelect } } }),
      ])).flat() : [];
      return { timeZone: hotel.timeZone, items: inbox.map((item) => ({ id: item.id, requestId: item.job.requestId, kind: item.job.kind, stage: item.job.stage,
        deliveredAt: item.deliveredAt.toISOString(), readAt: item.readAt?.toISOString() ?? null,
        active: relevant(item.job, item.job.request, now) && recipientEligible(item.job, item.job.request, member) })),
        deliveries: jobs.map((job) => ({ id: job.id, requestId: job.requestId, kind: job.kind, stage: job.stage, state: job.state, attempts: job.attempts,
          nextAttemptAt: job.nextAttemptAt.toISOString(), lastError: job.lastError, deliveredAt: job.deliveredAt?.toISOString() ?? null,
          active: relevant(job, job.request, now) && job.state !== 'CANCELLED' })) };
    }));
  }
  @Header('Cache-Control', 'no-store')
  @Post('notifications/:id/read') @HttpCode(200)
  read(@Headers('authorization') auth: string | undefined, @Param('id') id: string, @Body() value: unknown): Promise<StaffSuccess> {
    const hotelId = value && typeof value === 'object' ? (value as Record<string, unknown>).hotelId : undefined;
    if (!validId(id) || !validId(hotelId)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'requests.read', hotelId, async (db, scope) => {
      const where = { id, hotelId: scope.hotelId, recipientUserId: scope.userId, job: { request: requestBoundary(scope) } };
      if (!await db.notificationInbox.findFirst({ where, select: { id: true } })) fail('NOTIFICATION_NOT_FOUND', 404);
      await db.notificationInbox.updateMany({ where: { ...where, readAt: null }, data: { readAt: new Date() } });
      return { ok: true as const };
    }));
  }
  @Header('Cache-Control', 'no-store')
  @Get('notification-policy')
  policy(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string): Promise<NotificationPolicy> {
    if (!validId(hotelId)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) =>
      db.hotel.findUniqueOrThrow({ where: { id: scope.hotelId }, select: { escalationDelayMinutes: true } })));
  }
  @Header('Cache-Control', 'no-store')
  @Post('notification-policy') @HttpCode(200)
  savePolicy(@Headers('authorization') auth: string | undefined, @Body() value: unknown): Promise<NotificationPolicy> {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const { hotelId, escalationDelayMinutes } = input;
    if (!validId(hotelId) || !(escalationDelayMinutes === null || typeof escalationDelayMinutes === 'number' && Number.isInteger(escalationDelayMinutes) && escalationDelayMinutes >= 1 && escalationDelayMinutes <= 525600)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) =>
      db.hotel.update({ where: { id: scope.hotelId }, data: { escalationDelayMinutes }, select: { escalationDelayMinutes: true } })));
  }
}
