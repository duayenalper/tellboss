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
import { RoomQrService } from './room-qr.service';
import { RoomQrController } from './room-qr.controller';
import { GuestRequestController } from './guest-request.controller';
import { GuestRequestService } from './guest-request.service';
import { RequestTrackingService } from './request-tracking.service';
import { RequestTrackingController } from './request-tracking.controller';
import { RequestQueueService } from './request-queue.service';
import { RequestQueueController } from './request-queue.controller';
import { ClosurePolicyController } from './closure-policy.controller';
import { TimingPolicyController } from './timing-policy.controller';
import { NotificationsController } from './notifications.controller';
import { NotificationWorker } from './notification-worker';
import { ReceptionController } from './reception.controller';
import { ManagerController } from './manager.controller';

import { PrivacyController } from './privacy.controller';

import { OperationImportController } from './operation-import.controller';

import { PilotReportController } from './pilot-report.controller';

import { HotelManagementController } from './hotel-management.controller';

import { CommercialController } from './commercial.controller';

import { SupportController } from './support.controller';
import { PilotSettingsController } from './pilot-settings.controller';

@Module({
  controllers: [HealthController, DemoHotelController, OpenApiController, StaffController, OperationsController, RoomQrController, GuestRequestController, RequestTrackingController, RequestQueueController, ClosurePolicyController, TimingPolicyController, NotificationsController, ReceptionController, ManagerController, PrivacyController, OperationImportController, PilotReportController, HotelManagementController, CommercialController, SupportController, PilotSettingsController],
  providers: [PrismaService, HotelScopeService, StaffService, OperationsService, RoomQrService, GuestRequestService, RequestTrackingService, RequestQueueService, NotificationWorker],
})
export class AppModule {}
