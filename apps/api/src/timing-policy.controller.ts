import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { HotelTimingSettings } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { scopeFor } from './staff-policy';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }
async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (error) {
    if (error instanceof HttpException) throw error;
    return fail('DATABASE_UNAVAILABLE', 503);
  }
}
export function validTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value.length > 100 || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)*$/.test(value)) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: value }).format(); return true; } catch { return false; }
}
const validMinutes = (value: unknown): value is number | null => value === null || typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 525600;

type Shift = HotelTimingSettings['shifts'][number];
function parseShifts(value: unknown): Shift[] {
  if (!Array.isArray(value) || value.length > 24) fail('INVALID_INPUT', 400);
  const clock = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;
  const names = new Set<string>();
  return value.map(raw => {
    const v = raw as Record<string, unknown> | null;
    if (typeof v?.name !== 'string' || !v.name.trim() || v.name.length > 100 || typeof v.startsAt !== 'string' ||
        typeof v.endsAt !== 'string' || !clock.test(v.startsAt) || !clock.test(v.endsAt) || v.startsAt === v.endsAt ||
        !(v.contactUserId === null || typeof v.contactUserId === 'string' && v.contactUserId.length > 0 && v.contactUserId.length <= 128)) fail('INVALID_INPUT', 400);
    const name = v.name.trim(), key = name.toLocaleLowerCase('tr');
    if (names.has(key)) fail('INVALID_INPUT', 400);
    names.add(key);
    return { name, startsAt: v.startsAt, endsAt: v.endsAt, contactUserId: v.contactUserId };
  });
}

async function handoverContacts(db: Prisma.TransactionClient, hotelId: string) {
  const members = await db.membership.findMany({ where: { hotelId, active: true, user: { email: { not: null }, passwordHash: { not: null } } },
    select: { userId: true, hotelId: true, active: true, role: true, departmentId: true, departmentScope: true, user: { select: { displayName: true } } } });
  return members.filter(m => scopeFor(m, 'requests.reassign') !== null).map(m => ({ userId: m.userId, name: m.user.displayName, role: m.role }));
}
async function settings(db: Prisma.TransactionClient, hotelId: string): Promise<HotelTimingSettings> {
  const hotel = await db.hotel.findUniqueOrThrow({ where: { id: hotelId }, select: { timeZone: true, timeZoneEffectiveAt: true, shiftSchedule: true, shiftEffectiveAt: true } });
  const categories = await db.category.findMany({ where: { hotelId }, orderBy: { nameKey: 'asc' },
    select: { id: true, name: true, active: true, priority: true, priorityEffectiveAt: true, timingPolicies: { select: { priority: true, claimTargetMinutes: true, resolutionTargetMinutes: true, excludeWaiting: true, effectiveAt: true } } } });
  return { timeZone: hotel.timeZone, timeZoneEffectiveAt: hotel.timeZoneEffectiveAt?.toISOString() ?? null,
    shifts: parseShifts(hotel.shiftSchedule ?? []), shiftEffectiveAt: hotel.shiftEffectiveAt?.toISOString() ?? null,
    handoverContacts: await handoverContacts(db, hotelId),
    categories: categories.map(({ timingPolicies, priorityEffectiveAt, ...category }) => ({ ...category, priorityEffectiveAt: priorityEffectiveAt?.toISOString() ?? null,
      rules: timingPolicies.map(({ effectiveAt, ...rule }) => ({ ...rule, effectiveAt: effectiveAt?.toISOString() ?? null })) })) };
}

@Controller('staff/timing-policy')
export class TimingPolicyController {
  constructor(private readonly staff: StaffService) {}
  @Header('Cache-Control', 'no-store')
  @Get()
  read(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string) {
    if (!hotelId || hotelId.length > 128) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) => settings(db, scope.hotelId)));
  }

  @Header('Cache-Control', 'no-store')
  @Post() @HttpCode(200)
  save(@Headers('authorization') auth: string | undefined, @Body() value: unknown) {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const { hotelId, timeZone, categoryId, priority, claimTargetMinutes, resolutionTargetMinutes, excludeWaiting, shifts, activatePriority } = input;
    if (typeof hotelId !== 'string' || !hotelId || hotelId.length > 128) fail('INVALID_INPUT', 400);
    if (shifts !== undefined) {
      if (timeZone !== undefined || categoryId !== undefined) fail('INVALID_INPUT', 400);
      const schedule = parseShifts(shifts);
      return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
        const contacts = await handoverContacts(db, scope.hotelId);
        if (schedule.some(s => s.contactUserId && !contacts.some(c => c.userId === s.contactUserId))) fail('INVALID_INPUT', 400);
        await db.hotel.update({ where: { id: scope.hotelId }, data: { shiftSchedule: schedule, shiftEffectiveAt: new Date() } });
        return settings(db, scope.hotelId);
      }));
    }
    if (timeZone !== undefined) {
      if (!validTimeZone(timeZone) || categoryId !== undefined) fail('INVALID_INPUT', 400);
      return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
        await db.hotel.update({ where: { id: scope.hotelId }, data: { timeZone, timeZoneEffectiveAt: new Date() } });
        return settings(db, scope.hotelId);
      }));
    }
    if (typeof categoryId !== 'string' || !categoryId || categoryId.length > 128 || (priority !== 'NORMAL' && priority !== 'HIGH') ||
        !validMinutes(claimTargetMinutes) || !validMinutes(resolutionTargetMinutes) || typeof excludeWaiting !== 'boolean' || (activatePriority !== undefined && typeof activatePriority !== 'boolean')) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      if (!await db.category.findFirst({ where: { hotelId, id: categoryId }, select: { id: true } })) fail('OPERATION_NOT_FOUND', 404);
      const now = new Date();
      const rule = { claimTargetMinutes, resolutionTargetMinutes, excludeWaiting, effectiveAt: now };
      await db.categoryTimingPolicy.upsert({ where: { hotelId_categoryId_priority: { hotelId, categoryId, priority } },
        create: { hotelId, categoryId, priority, ...rule }, update: rule });
      if (activatePriority !== false) await db.category.update({ where: { hotelId_id: { hotelId, id: categoryId } }, data: { priority, priorityEffectiveAt: now } });
      return settings(db, hotelId);
    }));
  }
}
