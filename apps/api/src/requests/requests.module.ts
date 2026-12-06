import { Module } from '@nestjs/common'
import { EntitlementsModule } from '../entitlements/entitlements.module'
import { IdentityModule } from '../identity/identity.module'
import { RequestsController } from './requests.controller'
import { RequestsService } from './requests.service'

@Module({
  imports: [EntitlementsModule, IdentityModule],
  controllers: [RequestsController],
  providers: [RequestsService],
  exports: [RequestsService],
})
export class RequestsModule {}
