import { Module } from '@nestjs/common'
import { BillingModule } from './billing/billing.module'
import { CatalogModule } from './catalog/catalog.module'
import { DealsModule } from './deals/deals.module'
import { EntitlementsModule } from './entitlements/entitlements.module'
import { EventsModule } from './events/events.module'
import { FeedbackModule } from './feedback/feedback.module'
import { HealthModule } from './health/health.module'
import { IdentityModule } from './identity/identity.module'
import { LoyaltyModule } from './loyalty/loyalty.module'
import { OrdersModule } from './orders/orders.module'
import { PremiumModule } from './premium/premium.module'
import { PrismaModule } from './prisma/prisma.module'
import { PublishingModule } from './publishing/publishing.module'
import { RequestsModule } from './requests/requests.module'
import { VenuesModule } from './venues/venues.module'

@Module({
  imports: [
    PrismaModule,
    EntitlementsModule,
    VenuesModule,
    IdentityModule,
    CatalogModule,
    PublishingModule,
    FeedbackModule,
    OrdersModule,
    RequestsModule,
    DealsModule,
    PremiumModule,
    BillingModule,
    HealthModule,
    EventsModule,
    LoyaltyModule,
  ],
})
export class AppModule {}


