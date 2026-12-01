import { staffApi } from '../../api';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const hotelId=new URL(request.url).searchParams.get('hotelId')??'';
 const result=await staffApi('privacy/export?hotelId='+encodeURIComponent(hotelId));
 if(!result.ok)return Response.json({code:result.code},{status:result.status,headers:{'Cache-Control':'no-store'}});
 return Response.json(result.value,{headers:{'Content-Disposition':'attachment; filename="tellboss-hotel.json"','Cache-Control':'no-store'}});
}
