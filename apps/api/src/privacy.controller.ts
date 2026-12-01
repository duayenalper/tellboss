import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import { StaffService } from './staff.service';
async function safe<T>(fn:()=>Promise<T>):Promise<T>{try{return await fn();}catch(e){if(e instanceof HttpException)throw e;throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}}

@Controller('staff/privacy')
export class PrivacyController {
  constructor(private readonly staff: StaffService) {}
  @Get('export') @Header('Cache-Control','no-store')
  export(@Headers('authorization') auth:string|undefined,@Query('hotelId') hotelId:string) {
    return safe(()=>this.staff.withScope(auth,'export.read',hotelId,async(db,scope)=>{
      const where={hotelId:scope.hotelId};
      const [rooms,departments,requests,events,deletions]=await Promise.all([
        db.room.findMany({where,select:{id:true,code:true,active:true}}),
        db.department.findMany({where,select:{id:true,name:true,active:true,isReception:true}}),
        db.request.findMany({where,select:{id:true,roomId:true,categoryId:true,targetDepartmentId:true,channel:true,status:true,openedAt:true,firstClaimedAt:true,resolvedAt:true,closedAt:true,responsibleUserId:true,note:true,guestMessage:true,internalNote:true}}),
        db.requestEvent.findMany({where,select:{id:true,requestId:true,type:true,occurredAt:true,actorUserId:true,reason:true,guestMessage:true,internalNote:true}}),
        db.privacyDeletion.findMany({where,select:{id:true,requestId:true,requestedAt:true,completedAt:true}}),
      ]);
      await db.hotel.update({where:{id:scope.hotelId},data:{exportPreparedAt:new Date()}});
      await db.hotelManagementEvent.create({data:{hotelId:scope.hotelId,actorUserId:scope.userId,kind:"EXPORT_PREPARED",reason:"Yetkili otel veri dışa aktarımı",result:"PREPARED"}});
      return {hotelId:scope.hotelId,rooms,departments,requests,events,deletions};
    }));
  }
  @Post('deletion') @HttpCode(200) @Header('Cache-Control','no-store')
  requestDeletion(@Headers('authorization') auth:string|undefined,@Body() value:unknown) {
    const input=value as {hotelId?:unknown;requestId?:unknown}|null;
    if(typeof input?.hotelId!=='string'||typeof input.requestId!=='string'||!input.requestId||input.requestId.length>128)throw new HttpException({code:'INVALID_INPUT'},400);
    const requestId=input.requestId, hotelId=input.hotelId;
    return safe(()=>this.staff.withScope(auth,'export.read',hotelId,async(db,scope)=>{
      if(!await db.request.findFirst({where:{hotelId:scope.hotelId,id:requestId},select:{id:true}}))throw new HttpException({code:'REQUEST_NOT_FOUND'},404);
      const row=await db.privacyDeletion.upsert({where:{hotelId_requestId:{hotelId:scope.hotelId,requestId}},create:{hotelId:scope.hotelId,requestId,requestedBy:scope.userId},update:{},select:{id:true,requestId:true,requestedAt:true,completedAt:true}});
      return row;
    }));
  }
}
