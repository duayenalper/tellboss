import { Body, Controller, Header, Headers, HttpCode, HttpException, Post } from '@nestjs/common';
import { StaffService } from './staff.service';
import { operationKey } from './operation-routing';
import { createHash } from 'node:crypto';

export function parseImport(text:string){
  return text.replace(/^\uFEFF/,'').split(/\r?\n/).flatMap((raw,index)=>{
    if(!raw.trim())return [];
    const parts=raw.split(',').map(part=>part.trim());
    const [kind,label]=parts;
    const valid=parts.length===2&&(kind==='room'||kind==='department')&&!!label&&label.length<=100&&!label.includes('\0');
    return [{line:index+1,kind:valid?kind:'invalid',label:label??'',valid}];
  });
}
@Controller('staff/operation-import')
export class OperationImportController{
 constructor(private readonly staff:StaffService){}
 @Post() @HttpCode(200) @Header('Cache-Control','no-store')
 async run(@Headers('authorization') auth:string|undefined,@Body() value:unknown){
  const input=value as {hotelId?:unknown;text?:unknown;apply?:unknown;previewHash?:unknown}|null;
  if(typeof input?.hotelId!=='string'||typeof input.text!=='string'||input.text.length>60000||typeof input.apply!=='boolean')throw new HttpException({code:'INVALID_INPUT'},400);
  const hotelId=input.hotelId,text=input.text,apply=input.apply;
  const hash=createHash('sha256').update(JSON.stringify([hotelId,text])).digest('hex');
  if(apply&&input.previewHash!==hash)throw new HttpException({code:'INVALID_INPUT'},400);
  const parsed=parseImport(text);if(!parsed.length||parsed.length>500)throw new HttpException({code:'INVALID_INPUT'},400);
  try{return await this.staff.withScope(auth,'operations.manage',hotelId,async(db,scope)=>{
   const seen=new Set<string>();
   const rows: {line:number;kind:string;label:string;status:'NEW'|'EXISTING'|'INVALID';message:string;key:string}[]=[];
   for(const row of parsed){
    if(!row.valid){rows.push({...row,key:'',status:'INVALID',message:'room veya department, etiket bekleniyor'});continue;}
    const key=await operationKey(db,row.label);const dedupe=row.kind+':'+key;
    if(seen.has(dedupe)){rows.push({...row,key,status:'INVALID',message:'Dosyada yinelenen satır'});continue;} seen.add(dedupe);
    const existing=row.kind==='room'?await db.room.findUnique({where:{hotelId_codeKey:{hotelId:scope.hotelId,codeKey:key}}}):await db.department.findUnique({where:{hotelId_nameKey:{hotelId:scope.hotelId,nameKey:key}}});
    rows.push({...row,key,status:existing?'EXISTING':'NEW',message:existing?(existing.active?'Mevcut, değişmez':'Pasif mevcut, değişmez'):'Yeni kayıt'});
   }
   const errors=rows.some(r=>r.status==='INVALID');
   let created=0;
   if(apply&&!errors){
    for(const r of rows.filter(r=>r.status==='NEW')){
     if(r.kind==='room')created+=(await db.room.createMany({data:[{hotelId:scope.hotelId,code:r.label,codeKey:r.key}],skipDuplicates:true})).count;
     else created+=(await db.department.createMany({data:[{hotelId:scope.hotelId,name:r.label,nameKey:r.key,isReception:false}],skipDuplicates:true})).count;
    }
   }
   return {previewHash:hash,applied:apply&&!errors,created,rows:rows.map(r=>({line:r.line,kind:r.kind,label:r.label,status:r.status,message:r.message}))};
  });}catch(e){if(e instanceof HttpException)throw e;throw new HttpException({code:'DATABASE_UNAVAILABLE'},503);}
 }
}
