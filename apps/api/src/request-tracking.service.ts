import { HttpException, Injectable } from '@nestjs/common';
import type { GuestTrackingView, StaffSuccess } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { StaffService } from './staff.service';
import { isToken, tokenHash } from './staff-credentials';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }

@Injectable()
export class RequestTrackingService {
  constructor(private readonly prisma: PrismaService, private readonly staff: StaffService) {}

  async read(value: unknown): Promise<GuestTrackingView> {
    const key = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).key : undefined;
    if (!isToken(key)) fail('TRACKING_UNAVAILABLE', 404);
    const record = await this.prisma.requestTracking.findUnique({
      where: { keyHash: tokenHash(key), revokedAt: null, expiresAt: { gt: new Date() } },
      select: { request: { select: { category: { select: { name: true } }, status: true, updatedAt: true, guestMessage: true } } },
    });
    if (!record) fail('TRACKING_UNAVAILABLE', 404);
    const request = record.request;
    return { category: request.category.name, status: request.status, updatedAt: request.updatedAt.toISOString(), guestMessage: request.guestMessage };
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
