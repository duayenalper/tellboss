import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { HotelClosurePolicy } from '@tellboss/contracts';
import { StaffService } from './staff.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}

async function closurePolicy(db: Prisma.TransactionClient, hotelId: string): Promise<HotelClosurePolicy> {
  const h = await db.hotel.findUniqueOrThrow({ where: { id: hotelId }, select: { objectionWindowMinutes: true, autoCloseEnabled: true, closureEffectiveAt: true } });
  return { objectionWindowMinutes: h.objectionWindowMinutes, autoCloseEnabled: h.objectionWindowMinutes !== null && h.autoCloseEnabled, effectiveAt: h.closureEffectiveAt?.toISOString() ?? null };
}
@Controller('staff/closure-policy')
export class ClosurePolicyController {
  constructor(private readonly staff: StaffService) {}
  @Header('Cache-Control', 'no-store')
  @Get()
  read(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string): Promise<HotelClosurePolicy> {
    if (!hotelId) throw new HttpException({ code: 'INVALID_INPUT' }, 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) => closurePolicy(db, scope.hotelId)));
  }
  @Header('Cache-Control', 'no-store')
  @Post() @HttpCode(200)
  save(@Headers('authorization') auth: string | undefined, @Body() value: unknown): Promise<HotelClosurePolicy> {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const minutes = input.objectionWindowMinutes;
    if (typeof input.hotelId !== 'string' || !input.hotelId || !(minutes === null || typeof minutes === 'number' && Number.isInteger(minutes) && minutes >= 1 && minutes <= 525600)) throw new HttpException({ code: 'INVALID_INPUT' }, 400);
    const hotelId = input.hotelId;
    if (input.autoCloseEnabled !== undefined && typeof input.autoCloseEnabled !== 'boolean') throw new HttpException({ code: 'INVALID_INPUT' }, 400);
    const autoCloseEnabled = minutes !== null && input.autoCloseEnabled !== false;
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, async (db, scope) => {
      const current = await closurePolicy(db, scope.hotelId);
      if (current.objectionWindowMinutes === minutes && current.autoCloseEnabled === autoCloseEnabled && current.effectiveAt) return current;
      await db.hotel.update({ where: { id: scope.hotelId }, data: { objectionWindowMinutes: minutes, autoCloseEnabled, closureEffectiveAt: new Date() } });
      return closurePolicy(db, scope.hotelId);
    }));
  }
}
