import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { PilotSettings } from '@tellboss/contracts';
import { StaffService } from './staff.service';

type Db = Prisma.TransactionClient;
type Scope = PilotSettings['versions'][number]['scope'];
type Shift = PilotSettings['shifts'][number];
const bad = () => { throw new HttpException({code:'INVALID_INPUT'},400); };
const conflict = () => { throw new HttpException({code:'PILOT_CONFLICT'},409); };
function id(v: unknown): v is string { return typeof v==='string' && v.length>0 && v.length<=128; }
function date(v: unknown): v is string {
  return typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
}
function list(v: unknown, limit: number): v is string[] { return Array.isArray(v) && v.length>0 && v.length<=limit && v.every(id) && new Set(v).size===v.length; }
const canonical = (v: unknown): string => Array.isArray(v) ? '['+v.map(canonical).join(',')+']' : v!==null && typeof v==='object' ? '{'+Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>JSON.stringify(k)+':'+canonical(x)).join(',')+'}' : JSON.stringify(v);
async function settings(db: Db, hotelId: string): Promise<PilotSettings> {
  const [hotel,members,rooms,versions] = await Promise.all([
    db.hotel.findUniqueOrThrow({where:{id:hotelId},select:{primaryContactUserId:true,backupContactUserId:true,contactsUpdatedAt:true,shiftSchedule:true,timeZone:true}}),
    db.membership.findMany({where:{hotelId,active:true,user:{email:{not:null},passwordHash:{not:null}}},select:{userId:true,role:true,user:{select:{displayName:true}}},orderBy:{userId:'asc'}}),
    db.room.findMany({where:{hotelId,active:true},select:{id:true,code:true},orderBy:{codeKey:'asc'}}),
    db.pilotScopeVersion.findMany({where:{hotelId},orderBy:{version:'desc'}}),
  ]);
  const shifts=(hotel.shiftSchedule??[]) as Shift[];
  const current=versions[0]?.scope as Scope|undefined;
  const currentScopeValid=!!current && current.timeZone===hotel.timeZone &&
    current.rooms.every(r=>rooms.some(x=>x.id===r.id&&x.code===r.code)) &&
    current.shifts.every(s=>shifts.some(x=>canonical(x)===canonical(s)) && (!s.contactUserId || members.some(m=>m.userId===s.contactUserId&&m.role==='SHIFT_SUPERVISOR'))) &&
    members.some(m=>m.userId===current.responsibleUserId);
  return {primaryContactUserId:hotel.primaryContactUserId,backupContactUserId:hotel.backupContactUserId,contactsUpdatedAt:hotel.contactsUpdatedAt?.toISOString()??null,
    members:members.map(m=>({userId:m.userId,name:m.user.displayName,role:m.role})),rooms,shifts,timeZone:hotel.timeZone,currentScopeValid,
    versions:versions.map(v=>({version:v.version,scope:v.scope as Scope,createdAt:v.createdAt.toISOString(),approvedBy:v.approvedBy,approvedByName:v.approvedByName,approvedAt:v.approvedAt?.toISOString()??null}))};
}
async function safe<T>(fn:()=>Promise<T>):Promise<T>{try{return await fn();}catch(e){if(e instanceof HttpException)throw e;throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}}

@Controller('staff/hotel-management/pilot')
export class PilotSettingsController {
  constructor(private readonly staff: StaffService) {}
  @Get() @Header('Cache-Control','no-store')
  read(@Headers('authorization') auth:string|undefined,@Query('hotelId') hotelId:string) {
    if(!id(hotelId))return bad();
    return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,(db,scope)=>settings(db,scope.hotelId)));
  }
  @Post('contacts') @HttpCode(200) @Header('Cache-Control','no-store')
  contacts(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
    const v=value as Record<string,unknown>|null;
    if(!id(v?.hotelId)||!(v.primaryContactUserId===null||id(v.primaryContactUserId))||!(v.backupContactUserId===null||id(v.backupContactUserId))||
      (v.primaryContactUserId!==null&&v.primaryContactUserId===v.backupContactUserId)||!(v.expectedUpdatedAt===null||typeof v.expectedUpdatedAt==='string'))return bad();
    const {hotelId,primaryContactUserId,backupContactUserId,expectedUpdatedAt}=v;
    return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
      const s=await settings(db,scope.hotelId);
      if(s.contactsUpdatedAt!==expectedUpdatedAt)return conflict();
      if([primaryContactUserId,backupContactUserId].some(x=>x!==null&&!s.members.some(m=>m.userId===x)))return bad();
      if(s.primaryContactUserId===primaryContactUserId&&s.backupContactUserId===backupContactUserId)return s;
      await db.hotel.update({where:{id:scope.hotelId},data:{primaryContactUserId,backupContactUserId,contactsUpdatedAt:new Date()}});
      return settings(db,scope.hotelId);
    }));
  }
  @Post('draft') @HttpCode(200) @Header('Cache-Control','no-store')
  draft(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
    const v=value as Record<string,unknown>|null;
    if(!id(v?.hotelId)||!Number.isSafeInteger(v.expectedVersion)||Number(v.expectedVersion)<0||typeof v.floor!=='string'||!v.floor.trim()||v.floor.length>100||
      !list(v.roomIds,500)||!list(v.shiftNames,24)||!date(v.startsOn)||!date(v.endsOn)||v.startsOn>v.endsOn||!id(v.responsibleUserId))return bad();
    const {hotelId,floor,roomIds,shiftNames,startsOn,endsOn,responsibleUserId,expectedVersion}=v;
    return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
      const s=await settings(db,scope.hotelId);const current=s.versions[0];
      if((current?.version??0)!==expectedVersion)return conflict();
      const rooms=s.rooms.filter(r=>roomIds.includes(r.id)),shifts=s.shifts.filter(x=>shiftNames.includes(x.name)),member=s.members.find(m=>m.userId===responsibleUserId);
      if(rooms.length!==roomIds.length||shifts.length!==shiftNames.length||!member)return bad();
      const content:Scope={floor:floor.trim(),rooms,shifts,startsOn,endsOn,timeZone:s.timeZone,responsibleUserId,responsibleName:member.name};
      if(current&&canonical(current.scope)===canonical(content))return s;
      await db.pilotScopeVersion.create({data:{hotelId:scope.hotelId,version:(current?.version??0)+1,scope:content,createdBy:scope.userId}});
      return settings(db,scope.hotelId);
    }));
  }
  @Post('approve') @HttpCode(200) @Header('Cache-Control','no-store')
  approve(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
    const v=value as Record<string,unknown>|null;
    if(!id(v?.hotelId)||!Number.isSafeInteger(v.version)||Number(v.version)<1||v.authorized!==true)return bad();
    const {hotelId,version}=v;
    return safe(()=>this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
      const s=await settings(db,scope.hotelId),current=s.versions[0];
      if(!current||current.version!==version||!s.currentScopeValid)return conflict();
      if(current.approvedAt)return s;
      const actor=await db.user.findUniqueOrThrow({where:{id:scope.userId},select:{displayName:true}});
      await db.pilotScopeVersion.updateMany({where:{hotelId:scope.hotelId,version:current.version,approvedAt:null},data:{approvedBy:scope.userId,approvedByName:actor.displayName,approvedAt:new Date()}});
      return settings(db,scope.hotelId);
    }));
  }
}
