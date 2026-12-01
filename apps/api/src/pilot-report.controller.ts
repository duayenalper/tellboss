import { Body, Controller, Header, Headers, HttpCode, HttpException, Post } from '@nestjs/common';
import { StaffService } from './staff.service';
import { requestQueueSelect } from './request-queue.service';
import { calculateRequestTiming } from './request-timing';
const channels=['QR','PHONE','IN_PERSON','TRACKING'] as const;
type Channel=typeof channels[number];
const iso=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(v)&&Number.isFinite(Date.parse(v));
export function median(values:number[]):number|null{
 if(!values.length)return null;const sorted=[...values].sort((a,b)=>a-b),m=Math.floor(sorted.length/2);
 return sorted.length%2?sorted[m]:(sorted[m-1]+sorted[m])/2;
}
@Controller('staff/pilot-report')
export class PilotReportController{
 constructor(private readonly staff:StaffService){}
 @Post() @HttpCode(200) @Header('Cache-Control','no-store')
 async report(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
  const input=value as {hotelId?:unknown;start?:unknown;end?:unknown;floor?:unknown;shift?:unknown;rooms?:unknown;channel?:unknown}|null;
  if(typeof input?.hotelId!=='string'||!iso(input.start)||!iso(input.end)||typeof input.floor!=='string'||!input.floor.trim()||input.floor.length>100||typeof input.shift!=='string'||!input.shift.trim()||input.shift.length>100||!Array.isArray(input.rooms)||!input.rooms.length||input.rooms.length>500||input.rooms.some(r=>typeof r!=='string'||!r||r.length>100)||!(input.channel==='ALL'||channels.includes(input.channel as Channel)))throw new HttpException({code:'INVALID_INPUT'},400);
  const start=new Date(input.start),end=new Date(input.end),now=new Date();
  if(start>=end||end>now||end.getTime()-start.getTime()>92*86400000)throw new HttpException({code:'INVALID_INPUT'},400);
  const hotelId=input.hotelId,floor=input.floor.trim(),shift=input.shift.trim(),roomCodes=[...new Set(input.rooms as string[])],channel=input.channel as 'ALL'|Channel;
  const during=(d:Date)=>d>=start&&d<end;
  try{return await this.staff.withScope(auth,'reports.read',hotelId,async(db,scope)=>{
   const hotel=await db.hotel.findUniqueOrThrow({where:{id:scope.hotelId},select:{timeZone:true}});
   const rooms=await db.room.findMany({where:{hotelId:scope.hotelId,code:{in:roomCodes}},select:{id:true,code:true}});
   const missingRooms=roomCodes.filter(code=>!rooms.some(r=>r.code===code));
   const rows=await db.request.findMany({where:{hotelId:scope.hotelId,roomId:{in:rooms.map(r=>r.id)},openedAt:{lt:end},...(channel==='ALL'?{}:{channel}),OR:[{openedAt:{gte:start}},{events:{some:{type:'REASSIGNED',occurredAt:{gte:start,lt:end}}}}]},select:requestQueueSelect});
   const cohort=rows.filter(r=>during(r.openedAt));
   const claimed=cohort.filter(r=>r.firstClaimedAt!==null);
   const finished=cohort.filter(r=>['RESOLVED','CLOSED'].includes(r.status)&&r.resolvedAt!==null);
   const targeted=finished.filter(r=>r.resolutionTargetMinutes!==null);
   const within=targeted.filter(r=>calculateRequestTiming(r,now).resolution.result==='WITHIN_TARGET');
   const reopen=cohort.filter(r=>r.events.some(e=>e.type==='DISPUTED'&&during(e.occurredAt)));
   const handed=rows.filter(r=>r.events.some(e=>e.type==='REASSIGNED'&&during(e.occurredAt)));
   const unresolved=cohort.filter(r=>['OPEN','IN_PROGRESS','WAITING'].includes(r.status));
   return {hotelId:scope.hotelId,timeZone:hotel.timeZone,start:start.toISOString(),end:end.toISOString(),evaluatedAt:now.toISOString(),floor,shift,channel,rooms:rooms.map(r=>r.code),missingRooms,
    eligible:cohort.length,claimed:claimed.length,medianFirstClaimMs:median(claimed.map(r=>calculateRequestTiming(r,now).firstClaim.elapsedMs)),finished:finished.length,targeted:targeted.length,withinTarget:within.length,reopened:reopen.length,
    handedOver:handed.length,unassigned:unresolved.filter(r=>r.responsibleUserId===null).length,missingFirstClaim:cohort.length-claimed.length,missingTarget:finished.length-targeted.length};
  });}catch(e){if(e instanceof HttpException)throw e;throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}
 }
}
