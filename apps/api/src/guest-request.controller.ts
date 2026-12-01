import { Body, Controller, Header, HttpCode, HttpException, Post } from '@nestjs/common';
import { GuestRequestService } from './guest-request.service';

@Controller('guest/requests')
export class GuestRequestController {
  constructor(private readonly requests: GuestRequestService) {}

  @Header('Cache-Control', 'no-store')
  @Post() @HttpCode(200)
  async open(@Body() input: unknown) {
    try { return await this.requests.open(input); }
    catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
    }
  }
}
