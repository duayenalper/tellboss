import { Controller, Get, Header, HttpException } from '@nestjs/common';
import type { HealthResponse, ReadinessResponse } from '@tellboss/contracts';
import { PrismaService } from './prisma.service';
import { deploymentIdentity } from './deployment';

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health(): HealthResponse {
    return { service: 'api', status: 'ok' };
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  async ready(): Promise<ReadinessResponse> {
    const identity = deploymentIdentity();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      // The release requires this migration, not merely a live SQL server.
      await this.prisma.workerHeartbeat.count();
      return { service: 'api', status: 'ready', ...identity };
    } catch {
      throw new HttpException({ service: 'api', status: 'unavailable', ...identity }, 503);
    }
  }
}
