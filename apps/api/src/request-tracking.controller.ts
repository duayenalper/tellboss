import { Body, Controller, Header, Headers, HttpCode, HttpException, Param, Post } from '@nestjs/common';
import { RequestTrackingService } from './request-tracking.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}

@Controller()
export class RequestTrackingController {
  constructor(private readonly tracking: RequestTrackingService) {}
  @Header('Cache-Control', 'no-store')
  @Post('guest/tracking') @HttpCode(200)
  read(@Body() input: unknown) { return execute(() => this.tracking.read(input)); }

  @Header('Cache-Control', 'no-store')
  @Post('guest/tracking/action') @HttpCode(200)
  act(@Body() input: unknown) { return execute(() => this.tracking.act(input)); }

  @Header('Cache-Control', 'no-store')
  @Post('staff/requests/:requestId/tracking/revoke') @HttpCode(200)
  revoke(@Headers('authorization') authorization: string | undefined, @Param('requestId') requestId: string, @Body() input: unknown) {
    return execute(() => this.tracking.revoke(authorization, requestId, input));
  }
}
