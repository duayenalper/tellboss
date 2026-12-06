import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { EventsModule } from '../events/events.module'
import { IdentityModule } from '../identity/identity.module'
import { LoyaltyModule } from '../loyalty/loyalty.module'
import { OrdersController } from './orders.controller'
import { OrdersService } from './orders.service'

@Module({
  imports: [EntitlementsModule, IdentityModule, EventsModule, LoyaltyModule],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
