import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffApi,staffContext } from '../api';
import type { HotelManagement } from '@tellboss/contracts';
import { manageHotel } from './actions';
export const dynamic='force-dynamic';
export default async function Management({searchParams}:{searchParams:Promise<{result?:string}>}){
 const context=await staffContext();
 if(!context.ok||!context.value.selected||context.value.selected.role!=='HOTEL_ADMIN')redirect('/staff');
 const id=context.value.selected.hotelId;
 const result=await staffApi<HotelManagement>('hotel-management?hotelId='+encodeURIComponent(id));
 if(!result.ok)return <main className="demo-shell"><Link href="/staff">Personel alanı</Link><p role="alert">Otel yönetim bilgisi alınamadı.</p></main>;
 const h=result.value,q=await searchParams;
 const display=(date:string|null)=>date?new Date(date).toLocaleString('tr-TR',{timeZone:'UTC'})+' UTC':'Belirlenmedi';
 return <main className="demo-shell home-shell"><Link href="/staff">Personel alanı</Link><h1>Müşteri ve otel yönetimi</h1><h2>{h.name}</h2>
 {q.result&&<p role="status">{q.result==='ok'?'İşlem kaydedildi.':q.result==='export-failed'?'Veri aktarımı başarısız; yeniden deneyin.':'İşlem tamamlanamadı. Yetki ve girdileri kontrol edin.'}</p>}
 <section className="panel"><h3>Hizmet ve kapanış durumu</h3><p>Paket: {h.servicePackage??'Tanımlanmadı'}</p><p>Durum: {h.accessEndedAt?'Erişim sona erdi':h.closureRequestedAt?'Kapanış talebi bekliyor':'Aktif'}</p>
 <p>Kapanış isteği: {display(h.closureRequestedAt)}</p><p>Son veri aktarımı hazırlığı: {display(h.exportPreparedAt)}</p><p>Veri teslim teyidi: {display(h.deliveryConfirmedAt)}</p><p>Erişim bitişi: {display(h.accessEndedAt)}</p><p>Planlanan silme: {display(h.plannedDeletionAt)}</p>
 <p>JSON dosyasını güvenli alanda saklayın ve işletmeciye teslim aldığınızı teyit edin. Erişim, teslim teyidinden sonra yetkili işletmeci kapanışı yürürlüğe aldığında biter; bunun için belirlenmiş bir tarih yoksa süre uydurulmaz.</p>
 <Link prefetch={false} href={'/staff/privacy/export?hotelId='+encodeURIComponent(id)+'&from=management'}>Otel verisini indir (JSON)</Link>
 {!h.closureRequestedAt&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="closure"/><label htmlFor="closure-reason">Kapanış talebi gerekçesi</label><textarea id="closure-reason" name="reason" required maxLength={500}/><button>Kapanış talebi oluştur</button></form>}</section>
 <section className="panel"><h3>Yönetici devri</h3><p>Mevcut yönetici yeni yönetici davetini kabul edene kadar aktif kalır.</p><Link href="/staff/invitations">Yeni yönetici davet et</Link><ul>{h.managers.map(m=><li key={m.userId}>{m.name}</li>)}</ul>
 {h.managers.length>=2&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="transfer"/><label htmlFor="from">Görevi bırakacak yönetici</label><select id="from" name="fromUserId" required>{h.managers.map(m=><option key={m.userId} value={m.userId}>{m.name}</option>)}</select><label htmlFor="to">Devralan aktif yönetici</label><select id="to" name="toUserId" required>{h.managers.map(m=><option key={m.userId} value={m.userId}>{m.name}</option>)}</select><label htmlFor="transfer-reason">Devir gerekçesi</label><textarea id="transfer-reason" name="reason" required maxLength={500}/><button>Yönetici devrini tamamla</button></form>}</section>
 <section className="panel"><h3>Son işletim kayıtları</h3><ul>{h.events.map(e=><li key={e.id}>{display(e.occurredAt)} · {e.kind} · {e.reason} · {e.result} · işlem yapan: {e.actorUserId}</li>)}</ul></section></main>;
}
