import { HttpException, Injectable } from '@nestjs/common';
import type { HotelErrorResponse, HotelResponse } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';

@Injectable()
export class HotelScopeService {
  constructor(private readonly prisma: PrismaService) {}

  async getDemoHotel(hotelId: string): Promise<HotelResponse> {
    // İstemci kimliği seçemez. Üretimde, .env yanlış yapılandırılsa bile
    // yalnız dev betiğinin verdiği açık süreç argümanı olmadan demo açılmaz.
    if (
      process.env.NODE_ENV !== 'development' ||
      process.env.LOCAL_DEMO_ENABLED !== 'true' ||
      !process.argv.includes('--local-demo')
    ) {
      const error: HotelErrorResponse<401> = { code: 'DEMO_DISABLED' };
      throw new HttpException(error, 401);
    }

    const userId = 'demo-user-a';
    let hotel: HotelResponse | null;
    try {
      // Aktif üyelik ve istenen otel tek SQL sorgusunun kapsamında.
      hotel = await this.prisma.hotel.findFirst({
        where: { id: hotelId, accessEndedAt: null, memberships: { some: { userId, active: true } } },
        select: { id: true, name: true },
      });
    } catch {
      const error: HotelErrorResponse<503> = { code: 'DATABASE_UNAVAILABLE' };
      throw new HttpException(error, 503);
    }
    if (!hotel) {
      const error: HotelErrorResponse<403> = { code: 'HOTEL_ACCESS_DENIED' };
      throw new HttpException(error, 403);
    }
    return hotel;
  }
}
