import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { FeedbackController } from './feedback.controller'
import { FeedbackService } from './feedback.service'

@Module({
  imports: [EntitlementsModule, IdentityModule],
  controllers: [FeedbackController],
  providers: [FeedbackService],
  exports: [FeedbackService],
})
export class FeedbackModule {}
