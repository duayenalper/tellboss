import { Module } from '@nestjs/common'
import { EntitlementsModule } from './entitlements/entitlements.module'
import { HealthController } from './health/health.controller'
import { PrismaModule } from './prisma/prisma.module'
import { VenuesModule } from './venues/venues.module'

@Module({
  imports: [PrismaModule, EntitlementsModule, VenuesModule],
  controllers: [HealthController],
})
export class AppModule {}
