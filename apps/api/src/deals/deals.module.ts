import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { DealsController } from './deals.controller'
import { DealsService } from './deals.service'

@Module({
  imports: [IdentityModule, EntitlementsModule],
  controllers: [DealsController],
  providers: [DealsService],
  exports: [DealsService],
})
export class DealsModule {}
