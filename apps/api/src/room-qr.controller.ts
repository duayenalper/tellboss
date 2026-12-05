import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import { RoomQrService } from './room-qr.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}
@Controller()
export class RoomQrController {
  constructor(private readonly qr: RoomQrService) {}

  @Header('Cache-Control', 'no-store')
  @Get('staff/rooms/:roomId/qr')
  read(@Headers('authorization') auth: string | undefined, @Param('roomId') roomId: string, @Query('hotelId') hotelId?: string) {
    return execute(() => this.qr.read(auth, hotelId, roomId));
  }

  @Header('Cache-Control', 'no-store')
  @Post('staff/rooms/:roomId/qr') @HttpCode(200)
  change(@Headers('authorization') auth: string | undefined, @Param('roomId') roomId: string, @Body() input: unknown) {
    return execute(() => this.qr.change(auth, roomId, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post('staff/rooms/:roomId/presentation') @HttpCode(200)
  savePresentation(@Headers('authorization') auth: string | undefined, @Param('roomId') roomId: string, @Body() input: unknown) {
    return execute(() => this.qr.savePresentation(auth, roomId, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post('guest/room-context') @HttpCode(200)
  guest(@Body() input: unknown) { return execute(() => this.qr.guestContext(input)); }
}
