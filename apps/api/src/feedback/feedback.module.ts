import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { FeedbackController } from './feedback.controller'
import { FeedbackService } from './feedback.service'
import {
  defaultMailTransport,
  FeedbackNotifyService,
  MAIL_TRANSPORT,
} from './notify.service'

@Module({
  imports: [EntitlementsModule, IdentityModule],
  controllers: [FeedbackController],
  providers: [
    {
      provide: MAIL_TRANSPORT,
      useFactory: () => defaultMailTransport(),
    },
    FeedbackNotifyService,
    FeedbackService,
  ],
  exports: [FeedbackService, FeedbackNotifyService],
})
export class FeedbackModule {}
