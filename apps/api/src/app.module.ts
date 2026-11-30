import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { DemoHotelController } from './demo-hotel.controller';
import { HotelScopeService } from './hotel-scope.service';
import { PrismaService } from './prisma.service';
import { OpenApiController } from './openapi.controller';

@Module({
  controllers: [HealthController, DemoHotelController, OpenApiController],
  providers: [PrismaService, HotelScopeService],
})
export class AppModule {}
