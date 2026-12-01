import { Prisma,PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { CommercialError,serial,text } from './commercial';
import { normalizedEmail } from './staff-credentials';
type Db=Prisma.TransactionClient;
type Actor={id:string;kind:'HOTEL'|'OPERATOR'};
function bad(message:string):never{throw new CommercialError(message);}
const key=(v:unknown)=>{if(typeof v!=='string'||! /^[A-Za-z0-9_-]{16,100}$/.test(v))bad('Tekil işlem anahtarı gerekli.');return v;};
const hash=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const required=(v:unknown,max=1000)=>{const t=text(v,max);if(!t)bad('Zorunlu alan eksik.');return t;};
const policyFields={owner:true,scope:true,channel:true,hours:true,priorities:true,approved:true} as const;
const caseFields={id:true,kind:true,impact:true,priority:true,owner:true,state:true,version:true,classification:true,createdAt:true,events:{orderBy:{version:'asc' as const},select:{id:true,kind:true,actorKind:true,summary:true,version:true,occurredAt:true}}} as const;
export async function supportView(db:Db,hotelId:string){
 const policy=await db.supportPolicy.findUnique({where:{hotelId},select:policyFields});
 const cases=await db.supportCase.findMany({where:{hotelId},orderBy:{createdAt:'desc'},select:caseFields});
 return {policy,cases};
}
export async function openSupport(db:Db,hotelId:string,actor:Actor,raw:unknown){
 const v=raw as Record<string,unknown>|null,openingKey=key(v?.operationKey),kind=required(v?.kind,30),priority=required(v?.priority,30),impact=required(v?.impact);
 if(!['OUTAGE','WRONG_ROOM','ACCESS','CHANGE'].includes(kind)||!['LOW','NORMAL','HIGH','URGENT'].includes(priority))bad('Tür veya öncelik geçersiz.');
 const openingHash=hash([kind,priority,impact,actor.id,actor.kind]);
 const prior=await db.supportCase.findUnique({where:{hotelId_openingKey:{hotelId,openingKey}}});
 if(prior){if(prior.openingHash!==openingHash)bad('Anahtar farklı bildirime bağlı.');return {id:prior.id,version:prior.version,state:prior.state};}
 const row=await db.supportCase.create({data:{hotelId,openingKey,openingHash,kind,impact,priority,createdBy:actor.id}});
 await db.supportEvent.create({data:{hotelId,caseId:row.id,operationKey:openingKey,payloadHash:openingHash,kind:'OPENED',actorUserId:actor.id,actorKind:actor.kind,summary:impact,version:0}});
 return {id:row.id,version:row.version,state:row.state};
}
export async function updateSupport(db:Db,hotelId:string,actor:Actor,raw:unknown){
 const v=raw as Record<string,unknown>|null,caseId=required(v?.caseId,128),operationKey=key(v?.operationKey),action=required(v?.action,30);
 const version=v?.expectedVersion;if(typeof version!=='number'||!Number.isSafeInteger(version)||version<0)bad('Güncel sürüm gerekli.');
 if(actor.kind==='HOTEL'&&action!=='confirm')bad('Otel yalnız çözümü teyit eder.');
 if(actor.kind==='OPERATOR'&&!['assign','intervene','resolve','classify'].includes(action))bad('Geçersiz işletmeci işlemi.');
 const summary=action==='confirm'?'Otel çözümü teyit etti.':required(v?.summary);
 const internalNote=actor.kind==='OPERATOR'&&v?.internalNote?required(v.internalNote):null;
 const owner=action==='assign'?required(v?.owner,150):null;
 const classification=action==='classify'?required(v?.classification,30):null;
 if(classification&&!['CONFIGURATION','PRODUCT'].includes(classification))bad('Sınıflandırma geçersiz.');
 const payloadHash=hash([actor.id,actor.kind,action,summary,internalNote,owner,classification,version]);
 const incident=await db.supportCase.findFirst({where:{id:caseId,hotelId}});
 if(!incident)bad('Destek kaydı bulunamadı.');
 const prior=await db.supportEvent.findUnique({where:{caseId_operationKey:{caseId,operationKey}}});
 if(prior){if(prior.payloadHash!==payloadHash)bad('Anahtar farklı işleme bağlı.');return {id:caseId,version:incident.version,state:incident.state};}
 // Same semantic confirmation / classification with a new submission key is also a no-op.
 if(action==='confirm'&&incident.state==='CONFIRMED')return {id:caseId,version:incident.version,state:incident.state};
 if(action==='classify'&&incident.classification===classification)return {id:caseId,version:incident.version,state:incident.state};
 if(incident.version!==version)bad('Kayıt değişti; güncel sürümü okuyun.');
 const data:Prisma.SupportCaseUpdateManyMutationInput={version:{increment:1}};
 if(action==='assign'){if(incident.state==='CONFIRMED')bad('Kayıt teyit edilmiş.');data.owner=owner;data.state='ASSIGNED';}
 if(action==='intervene'){if(!incident.owner||incident.state==='CONFIRMED')bad('Aktif sorumlu gerekli.');data.state='ASSIGNED';}
 if(action==='resolve'){if(!incident.owner||incident.state==='CONFIRMED'||incident.state==='AWAITING_CONFIRMATION')bad('Çözüm işlemi uygun değil.');data.state='AWAITING_CONFIRMATION';}
 if(action==='confirm'){if(incident.state!=='AWAITING_CONFIRMATION')bad('Uygulanmış çözüm bekleniyor.');data.state='CONFIRMED';}
 if(action==='classify'){if(incident.kind!=='CHANGE'||incident.classification)bad('Sadece sınıflandırılmamış değişiklik talebi yönlendirilir.');data.classification=classification;}
 const changed=await db.supportCase.updateMany({where:{id:caseId,hotelId,version},data});
 if(changed.count!==1)bad('Kayıt değişti; güncel sürümü okuyun.');
 if(classification==='PRODUCT')await db.supportDevelopment.create({data:{hotelId,caseId,reason:summary,createdBy:actor.id}});
 await db.supportEvent.create({data:{hotelId,caseId,operationKey,payloadHash,kind:action.toUpperCase(),actorUserId:actor.id,actorKind:actor.kind,summary:action==='assign'?'Sorumlu: '+owner+' · '+summary:summary,internalNote,version:version+1}});
 const result=await db.supportCase.findUniqueOrThrow({where:{id:caseId},select:{id:true,version:true,state:true}});
 return result;
}
export async function supportOperator(db:PrismaClient,action:string,hotelId:string,operatorEmail:string,input:unknown){
 return serial(db,async tx=>{
  const user=await tx.user.findFirst({where:{email:normalizedEmail(operatorEmail)??'',passwordHash:{not:null},memberships:{some:{role:'HOTEL_ADMIN'}}},select:{id:true}});
  if(!user)bad('İşletmeci denetim kimliği yok.');
  if(!await tx.hotel.findUnique({where:{id:hotelId}}))bad('Otel bulunamadı.');
  if(action==='support-list')return {...await supportView(tx,hotelId),internal:await tx.supportEvent.findMany({where:{hotelId},orderBy:{occurredAt:'asc'}}),development:await tx.supportDevelopment.findMany({where:{hotelId}})};
  if(action==='support-policy'){
   const v=input as Record<string,unknown>|null;if(typeof v?.approved!=='boolean')bad('Onay durumu gerekli.');
   const data={owner:text(v.owner,150),scope:text(v.scope,1000),channel:text(v.channel,250),hours:text(v.hours,250),priorities:text(v.priorities,1000),approved:v.approved,updatedBy:user.id};
   if(data.approved&&(!data.owner||!data.scope||!data.channel||!data.hours||!data.priorities))bad('Onay için tüm destek alanları gerekli.');
   return tx.supportPolicy.upsert({where:{hotelId},create:{hotelId,...data},update:data});
  }
  if(action==='support-open')return openSupport(tx,hotelId,{id:user.id,kind:'OPERATOR'},input);
  if(action==='support-update')return updateSupport(tx,hotelId,{id:user.id,kind:'OPERATOR'},input);
  return bad('Bilinmeyen destek işlemi.');
 });
}
