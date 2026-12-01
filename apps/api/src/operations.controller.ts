import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import { OperationsService } from './operations.service';

async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}
@Controller('staff/operations')
export class OperationsController {
  constructor(private readonly operations: OperationsService) {}

  @Header('Cache-Control', 'no-store')
  @Get()
  list(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string) {
    return execute(() => this.operations.list(auth, hotelId));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':kind') @HttpCode(200)
  create(@Headers('authorization') auth: string | undefined, @Param('kind') kind: string, @Body() input: unknown) {
    return execute(() => this.operations.save(auth, kind, undefined, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post(':kind/:id') @HttpCode(200)
  update(@Headers('authorization') auth: string | undefined, @Param('kind') kind: string, @Param('id') id: string, @Body() input: unknown) {
    return execute(() => this.operations.save(auth, kind, id, input));
  }
}
