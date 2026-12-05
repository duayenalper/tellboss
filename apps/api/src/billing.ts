import { Prisma, PrismaClient } from '@prisma/client';
import { CommercialError, serial, text } from './commercial';
import { normalizedEmail } from './staff-credentials';
function invalid(message:string):never{throw new CommercialError(message);}
const iso=(value:unknown)=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value))invalid('UTC tarih gerekli.');const d=new Date(value as string);if(!Number.isFinite(d.getTime())||d.toISOString().replace('.000Z','Z')!==(value as string).replace('.000Z','Z'))invalid('Geçerli UTC tarih gerekli.');return d;};
const money=(value:unknown,combined=false)=>{if(typeof value!=='string'||!(combined?/^(0|[1-9]\d{0,12})(\.\d{1,2})?$/:/^(0|[1-9]\d{0,11})(\.\d{1,2})?$/).test(value))invalid('Geçerli ondalık tutar gerekli.');return new Prisma.Decimal(value as string);};
const currency=(value:unknown)=>{if(typeof value!=='string'||! /^[A-Z]{3}$/.test(value))invalid('Para birimi gerekli.');return value as string;};
type Db=Prisma.TransactionClient;
export async function billingView(db:Db,hotelId:string,now=new Date()){
 const agreements=await db.serviceAgreement.findMany({where:{hotelId},orderBy:{createdAt:'desc'},select:{id:true,offer:{select:{version:true}},periodLabel:true,currency:true,setupAmount:true,recurringAmount:true}});
 const periods=await db.servicePeriod.findMany({where:{hotelId},orderBy:{startsAt:'asc'},select:{id:true,agreementId:true,startsAt:true,endsAt:true,dueAt:true,currency:true,setupAmount:true,recurringAmount:true,activatedAt:true,cancelRequestedAt:true,payments:{select:{id:true,periodId:true,amount:true,currency:true,receivedAt:true,state:true}}}});
 const active=periods.find(p=>p.activatedAt&&p.startsAt<=now&&now<p.endsAt);
 return {agreements:agreements.map(a=>({id:a.id,version:a.offer.version,periodLabel:a.periodLabel,currency:a.currency,setupAmount:a.setupAmount.toFixed(2),recurringAmount:a.recurringAmount.toFixed(2)})),
  periods:periods.map(p=>({id:p.id,agreementId:p.agreementId,startsAt:p.startsAt.toISOString(),endsAt:p.endsAt.toISOString(),dueAt:p.dueAt.toISOString(),currency:p.currency,setupAmount:p.setupAmount.toFixed(2),recurringAmount:p.recurringAmount.toFixed(2),activatedAt:p.activatedAt?.toISOString()??null,cancelRequestedAt:p.cancelRequestedAt?.toISOString()??null,
   paymentStatus:p.activatedAt?'CONFIRMED':p.payments.some(x=>x.state==='REVIEW')?'REVIEW':'PENDING',overdue:!p.activatedAt&&p.dueAt<now})),
  payments:periods.flatMap(p=>p.payments.map(x=>({id:x.id,periodId:x.periodId,amount:x.amount.toFixed(2),currency:x.currency,receivedAt:x.receivedAt.toISOString(),state:x.state}))),
  activePeriodId:active?.id??null, cancellationPeriodId:periods.at(-1)?.activatedAt&&!periods.some(x=>x.cancelRequestedAt)?periods.at(-1)!.id:null};
}
export async function cancelPeriod(db:Db,hotelId:string,periodId:string,actor:string,now=new Date()){
 const p=await db.servicePeriod.findFirst({where:{id:periodId,hotelId}});
 if(!p||!p.activatedAt)invalid('Teyitli dönem bulunamadı.');
 if(p.cancelRequestedAt)return {ok:true,endsAt:p.endsAt.toISOString()};
 if(await db.servicePeriod.findFirst({where:{hotelId,startsAt:{gt:p.startsAt}}}))invalid('Sonraki dönem mevcut; işletmeci ile değerlendirilmeli.');
 await db.servicePeriod.update({where:{id:p.id},data:{cancelRequestedAt:now,cancelRequestedBy:actor}});
 return {ok:true,endsAt:p.endsAt.toISOString()};
}
export async function billingOperator(db:PrismaClient,action:string,id:string,operatorEmail:string,input:unknown){
 return serial(db,async tx=>{
  const actor=await tx.user.findFirst({where:{email:normalizedEmail(operatorEmail)??'',passwordHash:{not:null},memberships:{some:{role:'HOTEL_ADMIN'}}},select:{id:true}});
  if(!actor)invalid('İşletmeci denetim kimliği yok.');
  const v=input as Record<string,unknown>|null;
  if(action==='billing')return {...await billingView(tx,id),requests:await tx.hotelManagementEvent.findMany({where:{hotelId:id,kind:{in:['PAYMENT_REVIEW_REQUESTED','RENEWAL_REQUESTED']}},orderBy:{occurredAt:'desc'}}),agreementBindings:await tx.serviceAgreement.findMany({where:{hotelId:id},select:{id:true,offerId:true,boundBy:true,createdAt:true}}),payments:await tx.paymentConfirmation.findMany({where:{hotelId:id},orderBy:{recordedAt:'asc'},select:{id:true,periodId:true,reference:true,amount:true,currency:true,receivedAt:true,confirmedBy:true,recordedAt:true,state:true,reviewReason:true}})};
  if(action==='bind'){
   const hotelId=text(v?.hotelId,128);if(!hotelId)invalid('Açık otel kimliği gerekli.');
   const offer=await tx.commercialOffer.findUnique({where:{id}});
   if(!offer||offer.state!=='ACCEPTED'||!offer.acceptedAt)invalid('Kabul edilmiş teklif gerekli.');
   if(offer.targetHotelId&&offer.targetHotelId!==hotelId)invalid('Teklif başka otele sunuldu.');
   if(!await tx.hotel.findFirst({where:{id:hotelId,accessEndedAt:null}}))invalid('Açık otel bulunamadı; önce kurulum gerekli.');
   const prior=await tx.serviceAgreement.findUnique({where:{offerId:id}});
   if(prior){if(prior.hotelId!==hotelId)invalid('Teklif başka otele bağlı.');return {id:prior.id,state:'BOUND'};}
   const terms=offer.terms as Record<string,unknown>,periodLabel=text(terms.period,250);
   if(!periodLabel)invalid('Kabul edilmiş dönem bilgisi eksik.');
   const a=await tx.serviceAgreement.create({data:{hotelId,offerId:id,setupAmount:money(terms.setupAmount),recurringAmount:money(terms.recurringAmount),currency:currency(terms.currency),periodLabel,boundBy:actor.id}});
   return {id:a.id,state:'BOUND'};
  }
  if(action==='period'){
   const a=await tx.serviceAgreement.findUnique({where:{id},include:{hotel:{select:{accessEndedAt:true}}}});
   if(!a||a.hotel.accessEndedAt)invalid('Açık otel sözleşmesi gerekli.');
   const startsAt=iso(v?.startsAt),endsAt=iso(v?.endsAt),dueAt=iso(v?.dueAt);
   if(startsAt>=endsAt||dueAt>=endsAt)invalid('Dönem başlangıcı, bitişi ve vade kontrol edilmeli.');
   const prior=await tx.servicePeriod.findUnique({where:{hotelId_startsAt:{hotelId:a.hotelId,startsAt}}});
   if(prior){if(prior.agreementId!==id||prior.endsAt.getTime()!==endsAt.getTime()||prior.dueAt.getTime()!==dueAt.getTime())invalid('Dönem aynı başlangıçta farklı girdilere bağlı.');return {id:prior.id,state:'EXISTS'};}
   const last=await tx.servicePeriod.findFirst({where:{hotelId:a.hotelId},orderBy:{startsAt:'desc'}});
   if(last&&(!last.activatedAt||last.cancelRequestedAt||last.endsAt.getTime()!==startsAt.getTime()))invalid('Yalnız teyitli, iptal edilmemiş dönemin hemen sonraki dönemi açılır.');
   const first=!await tx.servicePeriod.findFirst({where:{agreementId:id}});
   const p=await tx.servicePeriod.create({data:{hotelId:a.hotelId,agreementId:id,startsAt,endsAt,dueAt,setupAmount:first?a.setupAmount:new Prisma.Decimal(0),recurringAmount:a.recurringAmount,currency:a.currency,createdBy:actor.id}});
   return {id:p.id,state:'PAYMENT_PENDING'};
  }
  if(action==='cancel'){
   const p=await tx.servicePeriod.findUnique({where:{id}});
   if(!p)invalid('Dönem bulunamadı.');
   return cancelPeriod(tx,p.hotelId,id,actor.id);
  }
  if(action!=='payment')invalid('Bilinmeyen ticari işlem.');
  const p=await tx.servicePeriod.findUnique({where:{id},include:{hotel:{select:{accessEndedAt:true}}}});
  if(!p||p.hotel.accessEndedAt)invalid('Açık otel dönemi gerekli.');
  const reference=text(v?.reference,150),amount=money(v?.amount,true),cur=currency(v?.currency),receivedAt=iso(v?.receivedAt);
  if(!reference||receivedAt>new Date())invalid('Ödeme referansı ve gerçekleşmiş tarih gerekli.');
  const prior=await tx.paymentConfirmation.findUnique({where:{reference}});
  if(prior){
   if(prior.periodId!==id||!prior.amount.equals(amount)||prior.currency!==cur||prior.receivedAt.getTime()!==receivedAt.getTime())invalid('Referans farklı bir teyide bağlı.');
   return {id:prior.id,state:prior.state,reviewReason:prior.reviewReason};
  }
  if(p.activatedAt)invalid('Dönem daha önce teyit edildi.');
  const reviewReason=cur!==p.currency?'CURRENCY_MISMATCH':!amount.equals(p.setupAmount.plus(p.recurringAmount))?'AMOUNT_MISMATCH':null;
  const payment=await tx.paymentConfirmation.create({data:{hotelId:p.hotelId,periodId:id,reference,amount,currency:cur,receivedAt,confirmedBy:actor.id,state:reviewReason?'REVIEW':'CONFIRMED',reviewReason}});
  if(!reviewReason)await tx.servicePeriod.update({where:{id},data:{activatedAt:new Date()}});
  return {id:payment.id,state:payment.state,reviewReason};
 });
}
