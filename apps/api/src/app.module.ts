import { Module } from '@nestjs/common'
import { EntitlementsModule } from './entitlements/entitlements.module'
import { HealthController } from './health/health.controller'
import { IdentityModule } from './identity/identity.module'
import { PrismaModule } from './prisma/prisma.module'
import { VenuesModule } from './venues/venues.module'

@Module({
  imports: [PrismaModule, EntitlementsModule, VenuesModule, IdentityModule],
  controllers: [HealthController],
})
export class AppModule {}
