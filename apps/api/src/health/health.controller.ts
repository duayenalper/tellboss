import { Controller, Get, Inject } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Controller('health')
export class HealthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get('live')
  live() {
    return { status: 'ok', service: 'tellboss-api' }
  }

  @Get('ready')
  async ready() {
    const db = await this.prisma.isReady()
    return { status: db ? 'ready' : 'degraded', db }
  }
}
