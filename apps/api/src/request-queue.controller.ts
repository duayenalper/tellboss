import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import { RequestQueueService } from './request-queue.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}

@Controller('staff/requests')
export class RequestQueueController {
  constructor(private readonly queue: RequestQueueService) {}

  @Header('Cache-Control', 'no-store')
  @Get()
  list(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string) {
    return execute(() => this.queue.list(auth, hotelId));
  }

  @Header('Cache-Control', 'no-store')
  @Get(':requestId')
  detail(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Query('hotelId') hotelId?: string) {
    return execute(() => this.queue.detail(auth, hotelId, requestId));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/resolve') @HttpCode(200)
  resolve(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.resolve(auth, requestId, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/wait') @HttpCode(200)
  wait(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.changeWait(auth, requestId, 'wait', input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/resume') @HttpCode(200)
  resume(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.changeWait(auth, requestId, 'resume', input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/route') @HttpCode(200)
  route(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.handover(auth, requestId, 'route', input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/reassign') @HttpCode(200)
  reassign(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.handover(auth, requestId, 'reassign', input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':requestId/claim') @HttpCode(200)
  claim(@Headers('authorization') auth: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.queue.claim(auth, requestId, input));
  }
}
