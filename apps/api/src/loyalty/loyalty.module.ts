import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import {
  defaultMailTransport,
  MAIL_TRANSPORT,
} from '../feedback/notify.service'
import { LoyaltyController } from './loyalty.controller'
import { LoyaltyService } from './loyalty.service'

@Module({
  imports: [EntitlementsModule],
  controllers: [LoyaltyController],
  providers: [
    {
      provide: MAIL_TRANSPORT,
      useFactory: () => defaultMailTransport(),
    },
    LoyaltyService,
  ],
  exports: [LoyaltyService],
})
export class LoyaltyModule {}
