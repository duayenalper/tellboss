import type { Prisma } from '@prisma/client';

export async function endHotelAccess(db:Prisma.TransactionClient,hotelId:string,at:Date){
 await db.hotel.updateMany({where:{id:hotelId,accessEndedAt:null},data:{accessEndedAt:at}});
 await db.staffSession.updateMany({where:{selectedHotelId:hotelId,revokedAt:null},data:{revokedAt:at}});
 await db.staffInvitation.updateMany({where:{hotelId,acceptedAt:null,expiresAt:{gt:at}},data:{expiresAt:at}});
 await db.roomQr.updateMany({where:{hotelId,revokedAt:null},data:{revokedAt:at}});
 await db.requestTracking.updateMany({where:{hotelId,revokedAt:null},data:{revokedAt:at}});
 await db.notificationJob.updateMany({where:{hotelId,state:'PENDING'},data:{state:'CANCELLED',lastError:'HOTEL_CLOSED'}});
}
