import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { PremiumController } from './premium.controller'
import { PremiumService } from './premium.service'

@Module({
  imports: [IdentityModule, EntitlementsModule],
  controllers: [PremiumController],
  providers: [PremiumService],
  exports: [PremiumService],
})
export class PremiumModule {}
