import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import type { ReceptionOptions, ReceptionRequestReceipt } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { createRequest, parseOpeningIntent, sameOpeningContent } from './guest-request.service';
import { tokenHash } from './staff-credentials';
import { trackingReceipt } from './request-tracking';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }
const validId = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 128;
async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (error) {
    if (error instanceof HttpException) throw error;
    return fail('DATABASE_UNAVAILABLE', 503);
  }
}
export function parseReceptionInput(value: unknown) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  if (!validId(input.hotelId) || !validId(input.roomId) || (input.channel !== 'PHONE' && input.channel !== 'IN_PERSON')) fail('INVALID_INPUT', 400);
  const intent = parseOpeningIntent(input);
  return { ...intent, hotelId: input.hotelId, roomId: input.roomId, channel: input.channel as 'PHONE' | 'IN_PERSON', requestKeyHash: tokenHash('reception:' + intent.requestKeyHash) };
}

@Controller('staff/reception/requests')
export class ReceptionController {
  constructor(private readonly staff: StaffService) {}

  @Header('Cache-Control', 'no-store')
  @Get()
  options(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string): Promise<ReceptionOptions> {
    if (!validId(hotelId)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'requests.openReception', hotelId, async (db, scope) => ({
      rooms: await db.room.findMany({ where: { hotelId: scope.hotelId, active: true }, select: { id: true, code: true }, orderBy: { codeKey: 'asc' } }),
      categories: await db.category.findMany({ where: { hotelId: scope.hotelId, active: true }, select: { id: true, name: true }, orderBy: { nameKey: 'asc' } }),
    })));
  }

  @Header('Cache-Control', 'no-store')
  @Post() @HttpCode(200)
  open(@Headers('authorization') auth: string | undefined, @Body() value: unknown): Promise<ReceptionRequestReceipt> {
    const input = parseReceptionInput(value);
    return execute(() => this.staff.withScope(auth, 'requests.openReception', input.hotelId, async (db, scope) => {
      const hotelId = scope.hotelId;
      const requestKeyHash = tokenHash(scope.userId + ':' + input.requestKeyHash);
      const existing = await db.request.findUnique({
        where: { hotelId_openedByUserId_requestKeyHash: { hotelId, openedByUserId: scope.userId, requestKeyHash } },
        select: { id: true, roomId: true, categoryId: true, language: true, note: true, channel: true, openedAt: true, tracking: true },
      });
      if (existing) {
        if (existing.roomId !== input.roomId || existing.channel !== input.channel || !sameOpeningContent(existing, input)) fail('REQUEST_KEY_CONFLICT', 409);
        return { requestId: existing.id, openedAt: existing.openedAt.toISOString(), tracking: trackingReceipt(existing.tracking, hotelId, existing.id) };
      }
      if (!await db.room.findFirst({ where: { hotelId, id: input.roomId, active: true }, select: { id: true } })) fail('ROOM_UNAVAILABLE', 409);
      const created = await createRequest(db, { hotelId, roomId: input.roomId, categoryId: input.categoryId, language: input.language,
        note: input.note, channel: input.channel, requestKeyHash, openedByUserId: scope.userId });
      return { ...created, openedAt: created.openedAt.toISOString() };
    }));
  }

  @Header('Cache-Control', 'no-store')
  @Get(':requestId/receipt')
  receipt(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string, @Param('requestId') requestId?: string): Promise<ReceptionRequestReceipt> {
    if (!validId(hotelId) || !validId(requestId)) fail('INVALID_INPUT', 400);
    return execute(() => this.staff.withScope(auth, 'requests.openReception', hotelId, async (db, scope) => {
      const row = await db.request.findFirst({ where: { hotelId: scope.hotelId, id: requestId, openedByUserId: scope.userId, channel: { in: ['PHONE','IN_PERSON'] } },
        select: { id: true, openedAt: true, tracking: true } });
      if (!row) fail('REQUEST_NOT_FOUND', 404);
      return { requestId: row.id, openedAt: row.openedAt.toISOString(), tracking: trackingReceipt(row.tracking, scope.hotelId, row.id) };
    }));
  }
}
