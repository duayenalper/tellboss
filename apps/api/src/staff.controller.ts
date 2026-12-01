import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Param, Post, Query } from '@nestjs/common';
import { StaffService } from './staff.service';

// No raw credentials, session or invitation tokens are written to logs.
async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (error) {
    if (error instanceof HttpException) throw error;
    throw new HttpException({ code: 'DATABASE_UNAVAILABLE' }, 503);
  }
}

@Controller('staff')
export class StaffController {
  constructor(private readonly staff: StaffService) {}

  @Header('Cache-Control', 'no-store')
  @Post('login') @HttpCode(200)
  login(@Body() input: unknown) { return execute(() => this.staff.login(input)); }

  @Header('Cache-Control', 'no-store')
  @Get('session')
  session(@Headers('authorization') auth?: string) { return execute(() => this.staff.getContext(auth)); }

  @Header('Cache-Control', 'no-store')
  @Post('select-hotel') @HttpCode(200)
  select(@Headers('authorization') auth: string | undefined, @Body() input: unknown) {
    return execute(() => this.staff.selectHotel(auth, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post('logout') @HttpCode(200)
  logout(@Headers('authorization') auth?: string) { return execute(() => this.staff.logout(auth)); }

  @Header('Cache-Control', 'no-store')
  @Get('invitations')
  invitations(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string) { return execute(() => this.staff.invitations(auth, hotelId)); }

  @Header('Cache-Control', 'no-store')
  @Post('invitations') @HttpCode(200)
  create(@Headers('authorization') auth: string | undefined, @Body() input: unknown) {
    return execute(() => this.staff.createInvitation(auth, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post('invitations/:id/renew') @HttpCode(200)
  renew(@Headers('authorization') auth: string | undefined, @Param('id') id: string) {
    return execute(() => this.staff.renewInvitation(auth, id));
  }

  @Header('Cache-Control', 'no-store')
  @Get('memberships')
  memberships(@Headers('authorization') auth: string | undefined, @Query('hotelId') hotelId?: string) {
    return execute(() => this.staff.memberships(auth, hotelId));
  }

  @Header('Cache-Control', 'no-store')
  @Post('memberships/:userId/deactivate') @HttpCode(200)
  deactivate(@Headers('authorization') auth: string | undefined, @Param('userId') userId: string, @Body() input: unknown) {
    return execute(() => this.staff.deactivateMembership(auth, userId, input));
  }

  @Header('Cache-Control', 'no-store')
  @Post('invitations/accept') @HttpCode(200)
  accept(@Body() input: unknown) { return execute(() => this.staff.acceptInvitation(input)); }
}
