import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { BillingController } from './billing.controller'
import { BillingService } from './billing.service'

@Module({
  imports: [IdentityModule, EntitlementsModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
