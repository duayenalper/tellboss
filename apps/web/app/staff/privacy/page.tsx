import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffContext } from '../api';
import { requestDeletion } from './actions';
export const dynamic='force-dynamic';
export default async function PrivacyPage({searchParams}:{searchParams:Promise<{result?:string}>}){
 const context=await staffContext();if(!context.ok||!context.value.selected||!context.value.permissions.includes('export.read'))redirect('/staff');
 const hotel=context.value.selected; const {result}=await searchParams;
 return <main className="demo-shell home-shell" key={hotel.hotelId}><Link href="/staff">Personel alanı</Link><h1>Veri ve gizlilik</h1>{result&&<p role="status">{result==='requested'?'Silme talebi kaydedildi.':'Talep kaydedilemedi.'}</p>}<p>{hotel.hotelName}</p><p><Link prefetch={false} href={'/staff/privacy/export?hotelId='+encodeURIComponent(hotel.hotelId)}>Otel verisini indir (JSON)</Link></p><form action={requestDeletion}><input type="hidden" name="hotelId" value={hotel.hotelId}/><label htmlFor="requestId">Silme talebine konu talep kimliği</label><input id="requestId" name="requestId" required maxLength={128}/><button>Silme talebi oluştur</button></form><p>Yetkili işletmeci incelemeden veri silinmez.</p></main>;
}
