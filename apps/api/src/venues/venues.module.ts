import { Module } from '@nestjs/common'
import { PublicVenuesController } from './public-venues.controller'
import { VenuesService } from './venues.service'

@Module({
  controllers: [PublicVenuesController],
  providers: [VenuesService],
  exports: [VenuesService],
})
export class VenuesModule {}
