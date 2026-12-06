import { Module } from '@nestjs/common'
import { IdentityModule } from '../identity/identity.module'
import { PublishingController } from './publishing.controller'
import {
  createDefaultSnapshotStore,
  PublishingService,
  SNAPSHOT_STORE,
} from './publishing.service'
import { ServicePointsService } from './service-points.service'

@Module({
  imports: [IdentityModule],
  controllers: [PublishingController],
  providers: [
    {
      provide: SNAPSHOT_STORE,
      useFactory: () => createDefaultSnapshotStore(),
    },
    PublishingService,
    ServicePointsService,
  ],
  exports: [PublishingService, ServicePointsService, SNAPSHOT_STORE],
})
export class PublishingModule {}
