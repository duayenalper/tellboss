import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { DemoHotelController } from './demo-hotel.controller';
import { HotelScopeService } from './hotel-scope.service';
import { PrismaService } from './prisma.service';
import { OpenApiController } from './openapi.controller';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';

@Module({
  controllers: [HealthController, DemoHotelController, OpenApiController, StaffController],
  providers: [PrismaService, HotelScopeService, StaffService],
})
export class AppModule {}
