import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@tellboss/contracts';

@Controller('health')
export class HealthController {
  @Get()
  health(): HealthResponse {
    return { service: 'api', status: 'ok' };
  }
}
