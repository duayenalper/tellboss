import { HttpException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { normalizedEmail, isToken, tokenHash, newToken } from './staff-credentials';

export const termKeys=['scope','installation','supportChannel','supportHours','period','unit','setupAmount','recurringAmount','currency','validUntil'] as const;
type Terms=Partial<Record<typeof termKeys[number],string>>;
export class CommercialError extends Error {}
function invalid(message:string):never{throw new CommercialError(message);}
export const text=(x:unknown,max=150)=>typeof x==='string'&&x.trim()&&x.trim().length<=max?x.trim():null;
const amount=(x:string)=>/^(0|[1-9]\d{0,11})(\.\d{1,2})?$/.test(x);
export function termsInput(value:unknown,complete=false,now=new Date()):Terms{
 if(!value||typeof value!=='object'||Array.isArray(value))invalid('Teklif alanları geçersiz.');
 const raw=value as Record<string,unknown>,out:Terms={};
 for(const k of termKeys){
  if(raw[k]===undefined||raw[k]===null||raw[k]===''){if(complete)invalid('Eksik ticari alan: '+k);continue;}
  const v=text(raw[k],k==='scope'||k==='installation'?2000:250);
  if(!v)invalid('Geçersiz alan: '+k);
  if((k==='setupAmount'||k==='recurringAmount')&&!amount(v))invalid('Tutar ondalık metin olmalı.');
  if(k==='currency'&&!/^[A-Z]{3}$/.test(v))invalid('Para birimi üç harfli kod olmalı.');
  if(k==='validUntil'&&(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(v)||!Number.isFinite(Date.parse(v))||(complete&&Date.parse(v)<=now.getTime())))invalid('Geçerli gelecek UTC tarihi gerekli.');
  out[k]=v;
 }
 return out;
}
export async function serial<T>(db:PrismaClient,fn:(tx:Prisma.TransactionClient)=>Promise<T>):Promise<T>{
 for(let i=0;i<3;i++){try{return await db.$transaction(fn,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(e){if(e instanceof Prisma.PrismaClientKnownRequestError&&['P2034','P2002'].includes(e.code)&&i<2)continue;throw e;}}
 throw new Error('Transaction failed');
}
// Shared acceptance for the private link and the authenticated hotel's offer.
export async function acceptOffer(tx: Prisma.TransactionClient, offer: { id: string; version: number; state: string; recipientEmail: string | null; acceptedAt: Date | null; terms: Prisma.JsonValue; targetHotelId: string | null }, email: string, name: string) {
 if(offer.recipientEmail!==email||!['PUBLISHED','ACCEPTED'].includes(offer.state))throw new HttpException({code:'OFFER_UNAVAILABLE'},404);
 if(offer.targetHotelId&&!await tx.membership.findFirst({where:{hotelId:offer.targetHotelId,role:'HOTEL_ADMIN',active:true,hotel:{accessEndedAt:null},user:{email,passwordHash:{not:null}}},select:{userId:true}}))throw new HttpException({code:'OFFER_UNAVAILABLE'},404);
 if(offer.acceptedAt)return {ok:true,acceptedAt:offer.acceptedAt,version:offer.version};
 if(Date.parse((offer.terms as {validUntil:string}).validUntil)<=Date.now())throw new HttpException({code:'OFFER_EXPIRED'},410);
 const at=new Date();
 await tx.commercialOffer.update({where:{id:offer.id},data:{state:'ACCEPTED',acceptedAt:at,acceptedBy:name}});
 return {ok:true,acceptedAt:at,version:offer.version};
}

export async function offerOperator(db:PrismaClient,action:string,id:string,operatorEmail:string,input:unknown){
 return serial(db,async tx=>{
  const actor=await tx.user.findFirst({where:{email:normalizedEmail(operatorEmail)??'',passwordHash:{not:null},memberships:{some:{role:'HOTEL_ADMIN'}}},select:{id:true}});
  if(!actor)invalid('İşletmeci denetim kimliği yok.');
  if(action==='leads')return {leads:await tx.demoLead.findMany({orderBy:{createdAt:'desc'},take:100,include:{offers:{select:{id:true,version:true,state:true,publishedAt:true,acceptedAt:true}}}})};
  if(action==='cost'){
   const v=input as Record<string,unknown>,period=text(v?.period,30),currency=text(v?.currency,3);
   if(!period||!currency||!/^[A-Z]{3}$/.test(currency)||!await tx.hotel.findUnique({where:{id}}))invalid('Otel, dönem ve para birimi gerekli.');
   const values:Record<string,{quality:string;value:string|null;unit:string}>={};
   for(const k of ['hosting','support','installation']){
    const m=v[k] as Record<string,unknown>|undefined;
    if(!m||!['MEASURED','ESTIMATED','UNKNOWN'].includes(String(m.quality)))invalid('Maliyet niteliği eksik: '+k);
    const unit=text(m.unit,30),val=m.quality==='UNKNOWN'?null:text(m.value,30);
    if(!unit||(m.quality!=='UNKNOWN'&&(!val||!amount(val))))invalid('Maliyet değeri/birimi geçersiz.');
    values[k]={quality:String(m.quality),value:val,unit};
   }
   return {cost:await tx.hotelCost.upsert({where:{hotelId_period:{hotelId:id,period}},create:{hotelId:id,period,currency,values,recordedBy:actor.id},update:{currency,values,recordedBy:actor.id}})};
  }
  if(action==='costs')return {costs:await tx.hotelCost.findMany({where:{hotelId:id},orderBy:{period:'desc'}})};
  if(action==='draft'){
   if(!await tx.demoLead.findUnique({where:{id}}))invalid('Demo kaydı bulunamadı.');
   const latest=await tx.commercialOffer.findFirst({where:{leadId:id},orderBy:{version:'desc'}});
   const terms=termsInput(input);
   const offer=latest?.state==='DRAFT'?await tx.commercialOffer.update({where:{id:latest.id},data:{terms,createdBy:actor.id}}):await tx.commercialOffer.create({data:{leadId:id,version:(latest?.version??0)+1,terms,createdBy:actor.id}});
   return {id:offer.id,version:offer.version,state:offer.state};
  }
  const offer=await tx.commercialOffer.findUnique({where:{id},include:{lead:true}});
  if(!offer)invalid('Teklif bulunamadı.');
  if(action==='target'){
   if(offer.state!=='DRAFT')invalid('Yalnız taslak teklif otele bağlanabilir.');
   const hotelId=text((input as Record<string,unknown>|null)?.hotelId,128);
   if(!hotelId)invalid('Açık otel kimliği gerekli.');
   if(!await tx.membership.findFirst({where:{hotelId,role:'HOTEL_ADMIN',active:true,hotel:{accessEndedAt:null},user:{email:offer.lead.email,passwordHash:{not:null}}},select:{userId:true}}))invalid('Otel ve teklif alıcısının aktif yönetici üyeliği gerekli.');
   await tx.commercialOffer.update({where:{id},data:{targetHotelId:hotelId}});
   return {id,state:'DRAFT',hotelId};
  }
  if(action==='show'){const {keyHash:_,...safe}=offer;return safe;}
  if(action==='withdraw'){
   if(offer.state!=='PUBLISHED')invalid('Yalnız sunulmuş teklif geri çekilir.');
   await tx.commercialOffer.update({where:{id},data:{state:'WITHDRAWN'}});return {state:'WITHDRAWN'};
  }
  if(action!=='publish'||offer.state!=='DRAFT')invalid('Yalnız taslak sunulabilir.');
  if(offer.targetHotelId&&!await tx.membership.findFirst({where:{hotelId:offer.targetHotelId,role:'HOTEL_ADMIN',active:true,hotel:{accessEndedAt:null},user:{email:offer.lead.email,passwordHash:{not:null}}},select:{userId:true}}))invalid('Hedef otelin güncel yetkili alıcısını kontrol edin.');
  const terms=termsInput(offer.terms,true);
  const token=newToken();
  await tx.commercialOffer.updateMany({where:{leadId:offer.leadId,state:'PUBLISHED'},data:{state:'SUPERSEDED'}});
  await tx.commercialOffer.update({where:{id},data:{state:'PUBLISHED',terms,keyHash:tokenHash(token),recipientEmail:offer.lead.email,publishedAt:new Date()}});
  return {state:'PUBLISHED',id,version:offer.version,token};
 });
}
