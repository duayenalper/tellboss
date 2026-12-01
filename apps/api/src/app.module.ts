import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { DemoHotelController } from './demo-hotel.controller';
import { HotelScopeService } from './hotel-scope.service';
import { PrismaService } from './prisma.service';
import { OpenApiController } from './openapi.controller';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { OperationsService } from './operations.service';
import { OperationsController } from './operations.controller';

@Module({
  controllers: [HealthController, DemoHotelController, OpenApiController, StaffController, OperationsController],
  providers: [PrismaService, HotelScopeService, StaffService, OperationsService],
})
export class AppModule {}
