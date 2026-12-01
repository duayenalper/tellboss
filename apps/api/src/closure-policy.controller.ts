import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { HotelClosurePolicy } from '@tellboss/contracts';
import { StaffService } from './staff.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}

@Controller('staff/closure-policy')
export class ClosurePolicyController {
  constructor(private readonly staff: StaffService) {}
  @Header('Cache-Control', 'no-store')
  @Get()
  read(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string): Promise<HotelClosurePolicy> {
    if (!hotelId) throw new HttpException({ code: 'INVALID_INPUT' }, 400);
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) => db.hotel.findUniqueOrThrow({ where: { id: scope.hotelId }, select: { objectionWindowMinutes: true } })));
  }
  @Header('Cache-Control', 'no-store')
  @Post() @HttpCode(200)
  save(@Headers('authorization') auth: string | undefined, @Body() value: unknown): Promise<HotelClosurePolicy> {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const minutes = input.objectionWindowMinutes;
    if (typeof input.hotelId !== 'string' || !input.hotelId || !(minutes === null || typeof minutes === 'number' && Number.isInteger(minutes) && minutes >= 1 && minutes <= 525600)) throw new HttpException({ code: 'INVALID_INPUT' }, 400);
    const hotelId = input.hotelId;
    return execute(() => this.staff.withScope(auth, 'operations.manage', hotelId, (db, scope) => db.hotel.update({ where: { id: scope.hotelId }, data: { objectionWindowMinutes: minutes }, select: { objectionWindowMinutes: true } })));
  }
}
