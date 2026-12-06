import { Module } from '@nestjs/common'
import { CatalogModule } from './catalog/catalog.module'
import { EntitlementsModule } from './entitlements/entitlements.module'
import { HealthController } from './health/health.controller'
import { IdentityModule } from './identity/identity.module'
import { PrismaModule } from './prisma/prisma.module'
import { PublishingModule } from './publishing/publishing.module'
import { VenuesModule } from './venues/venues.module'

@Module({
  imports: [
    PrismaModule,
    EntitlementsModule,
    VenuesModule,
    IdentityModule,
    CatalogModule,
    PublishingModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
