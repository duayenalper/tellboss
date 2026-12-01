import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import { StaffService } from './staff.service';
import { billingView, cancelPeriod } from './billing';
import { CommercialError } from './commercial';
function bad():never{throw new HttpException({code:'INVALID_INPUT'},400);}
async function safe<T>(fn:()=>Promise<T>):Promise<T>{try{return await fn();}catch(e){if(e instanceof HttpException)throw e;throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}}
const fields={id:true,name:true,servicePackage:true,closureRequestedAt:true,exportPreparedAt:true,deliveryConfirmedAt:true,accessEndedAt:true,plannedDeletionAt:true} as const;
@Controller('staff/hotel-management')
export class HotelManagementController{
 constructor(private readonly staff:StaffService){}
 @Get() @Header('Cache-Control','no-store')
 get(@Headers('authorization') auth:string|undefined,@Query('hotelId') hotelId:string){
  if(!hotelId)bad();
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
   const hotel=await db.hotel.findUniqueOrThrow({where:{id:scope.hotelId},select:fields});
   const managers=await db.membership.findMany({where:{hotelId:scope.hotelId,role:'HOTEL_ADMIN',active:true},select:{userId:true,user:{select:{displayName:true}}}});
   const events=await db.hotelManagementEvent.findMany({where:{hotelId:scope.hotelId},orderBy:{occurredAt:'desc'},take:100,select:{id:true,actorUserId:true,kind:true,reason:true,result:true,occurredAt:true}});
   const billing=await billingView(db,scope.hotelId);
   return {...hotel,billing,managers:managers.map(m=>({userId:m.userId,name:m.user.displayName})),events};
  }));
 }
 @Post('subscription-cancel') @HttpCode(200) @Header('Cache-Control','no-store')
 cancel(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
  const v=value as {hotelId?:unknown;periodId?:unknown}|null;
  if(typeof v?.hotelId!=='string'||typeof v.periodId!=='string'||!v.periodId)bad();
  const {hotelId,periodId}=v;
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
   try{return await cancelPeriod(db,scope.hotelId,periodId,scope.userId);}
   catch(e){if(e instanceof CommercialError)throw new HttpException({code:'PERIOD_CANNOT_CANCEL'},409);throw e;}
  }));
 }
 @Post('closure') @HttpCode(200) @Header('Cache-Control','no-store')
 request(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
  const v=value as {hotelId?:unknown;reason?:unknown}|null;
  if(typeof v?.hotelId!=='string'||typeof v.reason!=='string'||!v.reason.trim()||v.reason.length>500)bad();
  const hotelId=v.hotelId,reason=v.reason.trim();
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
   const result=await db.hotel.updateMany({where:{id:scope.hotelId,closureRequestedAt:null,accessEndedAt:null},data:{closureRequestedAt:new Date(),closureRequestedBy:scope.userId}});
   if(result.count)await db.hotelManagementEvent.create({data:{hotelId:scope.hotelId,actorUserId:scope.userId,kind:'CLOSURE_REQUESTED',reason,result:'PENDING'}});
   return {ok:true};
  }));
 }
 @Post('transfer') @HttpCode(200) @Header('Cache-Control','no-store')
 transfer(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
  const v=value as {hotelId?:unknown;fromUserId?:unknown;toUserId?:unknown;reason?:unknown}|null;
  if(typeof v?.hotelId!=='string'||typeof v.fromUserId!=='string'||typeof v.toUserId!=='string'||v.fromUserId===v.toUserId||typeof v.reason!=='string'||!v.reason.trim()||v.reason.length>500)bad();
  const {hotelId,fromUserId,toUserId}=v,reason=v.reason.trim();
  return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
   // Two active administrators must exist before any removal; target is an accepted membership.
   const target=await db.membership.findFirst({where:{hotelId:scope.hotelId,userId:toUserId,role:'HOTEL_ADMIN',active:true,user:{passwordHash:{not:null},email:{not:null}}}});
   if(!target)throw new HttpException({code:'ADMIN_REQUIRED'},409);
   const source=await db.membership.findFirst({where:{hotelId:scope.hotelId,userId:fromUserId,role:'HOTEL_ADMIN'}});
   if(!source)throw new HttpException({code:'MEMBERSHIP_NOT_FOUND'},404);
   if(source.active){
    await db.membership.update({where:{userId_hotelId:{userId:fromUserId,hotelId:scope.hotelId}},data:{active:false}});
    await db.hotelManagementEvent.create({data:{hotelId:scope.hotelId,actorUserId:scope.userId,kind:'ADMIN_TRANSFER',reason,result:fromUserId+' → '+toUserId}});
   }
   return {ok:true};
  }));
 }
}
