import { Body,Controller,Header,HttpCode,HttpException,Post } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { normalizedEmail,isToken,tokenHash } from './staff-credentials';
import { serial,text,termsInput } from './commercial';
function fail(code:string,status:number):never{throw new HttpException({code},status);}
async function safe<T>(fn:()=>Promise<T>):Promise<T>{try{return await fn();}catch(e){if(e instanceof HttpException)throw e;return fail('DATABASE_UNAVAILABLE',503);}}
@Controller('commercial')
export class CommercialController{
 constructor(private readonly db:PrismaService){}
 @Post('demo') @HttpCode(200) @Header('Cache-Control','no-store')
 async demo(@Body() value:unknown){
  const v=value as Record<string,unknown>|null,hotelName=text(v?.hotelName),contactName=text(v?.contactName),email=normalizedEmail(v?.email);
  if(!hotelName||!contactName||!email)fail('INVALID_INPUT',400);
  await safe(()=>this.db.demoLead.create({data:{hotelName,contactName,email}}));
  return {ok:true};
 }
 @Post('offer') @HttpCode(200) @Header('Cache-Control','no-store')
 async offer(@Body() value:unknown){
  const v=value as Record<string,unknown>|null;if(!isToken(v?.key))fail('OFFER_UNAVAILABLE',404);
  const hash=tokenHash(v.key);
  const row=await safe(()=>this.db.commercialOffer.findUnique({where:{keyHash:hash},include:{lead:{select:{hotelName:true}}}}));
  if(!row||!['PUBLISHED','ACCEPTED'].includes(row.state))fail('OFFER_UNAVAILABLE',404);
  if(row.state==='PUBLISHED'&&Date.parse((row.terms as {validUntil:string}).validUntil)<=Date.now())fail('OFFER_EXPIRED',410);
  return {hotelName:row.lead.hotelName,version:row.version,terms:termsInput(row.terms),acceptedAt:row.acceptedAt};
 }
 @Post('accept') @HttpCode(200) @Header('Cache-Control','no-store')
 async accept(@Body() value:unknown){
  const v=value as Record<string,unknown>|null, email=normalizedEmail(v?.email),name=text(v?.name);
  if(!isToken(v?.key)||!email||!name||v.authorized!==true)fail('INVALID_INPUT',400);
  const hash=tokenHash(v.key);
  return safe(()=>serial(this.db,async tx=>{
   const offer=await tx.commercialOffer.findUnique({where:{keyHash:hash}});
   if(!offer||offer.recipientEmail!==email||!['PUBLISHED','ACCEPTED'].includes(offer.state))fail('OFFER_UNAVAILABLE',404);
   if(offer.acceptedAt)return {ok:true,acceptedAt:offer.acceptedAt,version:offer.version};
   if(Date.parse((offer.terms as {validUntil:string}).validUntil)<=Date.now())fail('OFFER_EXPIRED',410);
   const at=new Date();
   await tx.commercialOffer.update({where:{id:offer.id},data:{state:'ACCEPTED',acceptedAt:at,acceptedBy:name}});
   return {ok:true,acceptedAt:at,version:offer.version};
  }));
 }
}
