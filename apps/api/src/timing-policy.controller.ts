import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { HotelTimingSettings } from '@tellboss/contracts';
import { StaffService } from './staff.service';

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

async function settings(db: Prisma.TransactionClient, hotelId: string): Promise<HotelTimingSettings> {
  const hotel = await db.hotel.findUniqueOrThrow({ where: { id: hotelId }, select: { timeZone: true } });
  const categories = await db.category.findMany({ where: { hotelId }, orderBy: { nameKey: 'asc' },
    select: { id: true, name: true, active: true, priority: true, timingPolicies: { select: { priority: true, claimTargetMinutes: true, resolutionTargetMinutes: true, excludeWaiting: true } } } });
  return { timeZone: hotel.timeZone, categories: categories.map(({ timingPolicies, ...category }) => ({ ...category, rules: timingPolicies })) };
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
    const { hotelId, timeZone, categoryId, priority, claimTargetMinutes, resolutionTargetMinutes, excludeWaiting } = input;
    if (typeof hotelId !== 'string' || !hotelId || hotelId.length > 128) fail('INVALID_INPUT', 400);
    if (timeZone !== undefined) {
      if (!validTimeZone(timeZone) || categoryId !== undefined) fail('INVALID_INPUT', 400);
      return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
        await db.hotel.update({ where: { id: scope.hotelId }, data: { timeZone } });
        return settings(db, scope.hotelId);
      }));
    }
    if (typeof categoryId !== 'string' || !categoryId || categoryId.length > 128 || (priority !== 'NORMAL' && priority !== 'HIGH') ||
        !validMinutes(claimTargetMinutes) || !validMinutes(resolutionTargetMinutes) || typeof excludeWaiting !== 'boolean') fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      if (!await db.category.findFirst({ where: { hotelId, id: categoryId }, select: { id: true } })) fail('OPERATION_NOT_FOUND', 404);
      const rule = { claimTargetMinutes, resolutionTargetMinutes, excludeWaiting };
      await db.categoryTimingPolicy.upsert({ where: { hotelId_categoryId_priority: { hotelId, categoryId, priority } },
        create: { hotelId, categoryId, priority, ...rule }, update: rule });
      await db.category.update({ where: { hotelId_id: { hotelId, id: categoryId } }, data: { priority } });
      return settings(db, hotelId);
    }));
  }
}
