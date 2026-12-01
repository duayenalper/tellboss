import { Body,Controller,Get,Header,Headers,HttpCode,HttpException,Post,Query } from '@nestjs/common';
import { StaffService } from './staff.service';
import { CommercialError } from './commercial';
import { openSupport,supportView,updateSupport } from './support';
function bad():never{throw new HttpException({code:'INVALID_INPUT'},400);}
async function safe<T>(fn:()=>Promise<T>):Promise<T>{
 try{return await fn();}catch(e){if(e instanceof HttpException)throw e;if(e instanceof CommercialError)throw new HttpException({code:'SUPPORT_CONFLICT'},409);throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}
}
@Controller('staff/hotel-management/support')
export class SupportController{
 constructor(private readonly staff:StaffService){}
 @Get() @Header('Cache-Control','no-store')
 list(@Headers('authorization') auth:string|undefined,@Query('hotelId') hotelId:string){
  if(!hotelId)bad();
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,(db,scope)=>supportView(db,scope.hotelId)));
 }
 @Post('open') @HttpCode(200) @Header('Cache-Control','no-store')
 open(@Headers('authorization') auth:string|undefined,@Body() raw:unknown){
  const v=raw as Record<string,unknown>|null;if(typeof v?.hotelId!=='string'||!v.hotelId)bad();const hotelId=v.hotelId;
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,(db,scope)=>openSupport(db,scope.hotelId,{id:scope.userId,kind:'HOTEL'},v)));
 }
 @Post('confirm') @HttpCode(200) @Header('Cache-Control','no-store')
 confirm(@Headers('authorization') auth:string|undefined,@Body() raw:unknown){
  const v=raw as Record<string,unknown>|null;if(typeof v?.hotelId!=='string'||!v.hotelId)bad();const hotelId=v.hotelId;
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,(db,scope)=>updateSupport(db,scope.hotelId,{id:scope.userId,kind:'HOTEL'},{...v,action:'confirm'})));
 }
}
