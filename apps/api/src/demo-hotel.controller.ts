import { Controller, Get, Header, Param } from '@nestjs/common';
import type { HotelResponse } from '@tellboss/contracts';
import { HotelScopeService } from './hotel-scope.service';

@Controller('demo/hotels')
export class DemoHotelController {
  constructor(private readonly scope: HotelScopeService) {}

  @Get(':hotelId')
  @Header('Cache-Control', 'no-store')
  hotel(@Param('hotelId') hotelId: string): Promise<HotelResponse> {
    return this.scope.getDemoHotel(hotelId);
  }
}
