import { appendFileSync, existsSync, openSync, closeSync, fsyncSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { loadEnvFile } from 'node:process';
import { Prisma, PrismaClient } from '@prisma/client';
import { normalizedEmail } from './staff-credentials';
import { endHotelAccess } from './hotel-lifecycle';
import { supportOperator } from './support';

function privatePath(file:string){
 const root=realpathSync(resolve(__dirname,'../../..')), path=resolve(file);
 if(path!==file||!existsSync(dirname(path)))throw new Error('Mutlak özel dosya yolu gerekli.');
 const parent=realpathSync(dirname(path));
 if(parent===root||parent.startsWith(root+sep)||existsSync(path)&&realpathSync(path)!==path)throw new Error('Dosya repo dışında, doğrudan özel dizinde olmalı.');
 return path;
}
async function main(){
 if(existsSync('.env'))loadEnvFile('.env');
 const [action,hotelId,operatorEmail,reason,value]=process.argv.slice(2).filter(x=>x!=='--');
 const prisma=new PrismaClient();
 try{
  if(['support-list','support-policy','support-open','support-update'].includes(action)){
   if(!hotelId||!normalizedEmail(operatorEmail))throw new Error('Otel ve işletmeci gerekli.');
   const input=action==='support-list'?null:JSON.parse(readFileSync(privatePath(reason),'utf8'));
   console.log(JSON.stringify(await supportOperator(prisma,action,hotelId,operatorEmail,input)));return;
  }
  if(action==='reconcile'){
   // Explicitly reviewed external closure ledger, in quarantined restored DB only.
   if(hotelId!=='--reviewed' || !operatorEmail)throw new Error('reconcile --reviewed MUTLAK_DEFTER');
   const entries=readFileSync(privatePath(operatorEmail),'utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line) as {hotelId:string;accessEndedAt:string});
   await prisma.$transaction(async db=>{
    const fence=await db.recoveryFence.findUnique({where:{id:1}});
    if(!fence||fence.accessReconciledAt)throw new Error('Yalnız uzlaştırılmamış kurtarma karantinasında.');
    for(const e of entries){
     const at=new Date(e.accessEndedAt);
     if(typeof e.hotelId!=='string'||!e.hotelId||!Number.isFinite(at.getTime()))throw new Error('Kapanış defteri geçersiz.');
     if(await db.hotel.findUnique({where:{id:e.hotelId}}))await endHotelAccess(db,e.hotelId,at);
    }
    await db.recoveryFence.update({where:{id:1},data:{accessReconciledAt:new Date()}});
   },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
   console.log('Kapanış defteri uzlaştırıldı.');return;
  }
  if(!['status','package','support','delivery','close','retention'].includes(action)||!hotelId||!normalizedEmail(operatorEmail))throw new Error('Kullanım: hotel:manage -- status|package|support|delivery|close|retention OTEL_ID ISLETMECI_EMAIL GEREKCE [DEGER/DEFTER]');
  if(action!=='status'&&(!reason?.trim()||reason.length>500))throw new Error('Gerekçe gerekli.');
  const outcome=await prisma.$transaction(async db=>{
   // Shell access is the operator permission; email identifies existing audit actor only.
   const actor=await db.user.findFirst({where:{email:normalizedEmail(operatorEmail)!,passwordHash:{not:null},memberships:{some:{role:'HOTEL_ADMIN'}}},select:{id:true}});
   if(!actor)throw new Error('İşletmeci denetim kimliği bulunamadı.');
   const hotel=await db.hotel.findUnique({where:{id:hotelId},select:{id:true,name:true,servicePackage:true,closureRequestedAt:true,exportPreparedAt:true,deliveryConfirmedAt:true,accessEndedAt:true,plannedDeletionAt:true}});
   if(!hotel)throw new Error('Otel bulunamadı.');
   if(action==='status')return {...hotel,managers:await db.membership.findMany({where:{hotelId,role:'HOTEL_ADMIN',active:true},select:{userId:true,user:{select:{displayName:true}}}}),events:await db.hotelManagementEvent.findMany({where:{hotelId},orderBy:{occurredAt:'desc'},take:100})};
   let result='RECORDED';
   if(action==='package'){
    if(hotel.accessEndedAt||!value?.trim()||value.length>100)throw new Error('Geçerli paket etiketi gerekli.');
    await db.hotel.update({where:{id:hotelId},data:{servicePackage:value.trim()}});result='UPDATED';
   }else if(action==='delivery'){
    if(hotel.accessEndedAt||!hotel.closureRequestedAt||!hotel.exportPreparedAt||hotel.exportPreparedAt<hotel.closureRequestedAt)throw new Error('Kapanış isteği sonrası başarılı dışa aktarım gerekli.');
    if(hotel.deliveryConfirmedAt)return {state:'ALREADY_CONFIRMED'};
    await db.hotel.update({where:{id:hotelId},data:{deliveryConfirmedAt:new Date()}});result='CONFIRMED';
   }else if(action==='close'){
    if(hotel.accessEndedAt)return {state:'ALREADY_CLOSED'};
    if(!hotel.closureRequestedAt||!hotel.deliveryConfirmedAt)throw new Error('Kapanış isteği ve teslim teyidi gerekli.');
    if(!value)throw new Error('Bağımsız kapanış defteri gerekli.');
    const at=new Date(), path=privatePath(value);
    // Durable external intent before DB commit: on uncertain commit recovery errs closed.
    const fd=openSync(path,'a',0o600);
    try{appendFileSync(fd,JSON.stringify({hotelId,accessEndedAt:at.toISOString()})+'\n');fsyncSync(fd);}finally{closeSync(fd);}
    await endHotelAccess(db,hotelId,at);result='ACCESS_ENDED';
   }else if(action==='retention'){
    const date=new Date(value);
    if(!hotel.accessEndedAt||!value||!Number.isFinite(date.getTime())||date<=hotel.accessEndedAt)throw new Error('Kapanmış otel için onaylı gelecek silme tarihi gerekli.');
    await db.hotel.update({where:{id:hotelId},data:{plannedDeletionAt:date}});result='PLANNED_ONLY';
   }
   await db.hotelManagementEvent.create({data:{hotelId,actorUserId:actor.id,kind:action.toUpperCase(),reason:reason.trim(),result}});
   return {state:result};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:10000});
  console.log(JSON.stringify(outcome));
 }finally{await prisma.$disconnect();}
}
main().catch(e=>{console.error(e instanceof Prisma.PrismaClientKnownRequestError?'İşlem tamamlanamadı; aynı otelde yeniden kontrol edin.':e instanceof Error?e.message:'İşlem başarısız.');process.exitCode=1;});
