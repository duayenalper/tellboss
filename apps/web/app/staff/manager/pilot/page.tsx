import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { PilotReport } from '@tellboss/contracts';
import { staffApi,staffContext } from '../../api';
export const dynamic='force-dynamic';
type Query={start?:string;end?:string;floor?:string;shift?:string;rooms?:string;channel?:string};
export default async function PilotReportPage({searchParams}:{searchParams:Promise<Query>}){
 const context=await staffContext();if(!context.ok||!context.value.selected||!context.value.permissions.includes('reports.read'))redirect('/staff');
 const hotel=context.value.selected,q=await searchParams;
 const result=q.start?await staffApi<PilotReport>('pilot-report',{method:'POST',body:{hotelId:hotel.hotelId,start:q.start,end:q.end,floor:q.floor,shift:q.shift,rooms:(q.rooms??'').split(',').map(v=>v.trim()).filter(Boolean),channel:q.channel??'ALL'}}):null;
 const report=result?.ok?result.value:null;
 return <main className="demo-shell home-shell"><Link href="/staff/manager">Yönetici görünümü</Link><h1>Pilot ölçüm raporu</h1><p>{hotel.hotelName}</p>
 <form method="get"><label htmlFor="start">Başlangıç (ISO 8601, zaman dilimi dahil)</label><input id="start" name="start" placeholder="2026-12-01T08:00:00+03:00" defaultValue={q.start} required/>
 <label htmlFor="end">Bitiş (dahil değil)</label><input id="end" name="end" placeholder="2026-12-01T16:00:00+03:00" defaultValue={q.end} required/>
 <label htmlFor="floor">Kat etiketi</label><input id="floor" name="floor" defaultValue={q.floor} required maxLength={100}/>
 <label htmlFor="shift">Vardiya etiketi</label><input id="shift" name="shift" defaultValue={q.shift} required maxLength={100}/>
 <label htmlFor="rooms">Seçili oda kodları, virgülle</label><input id="rooms" name="rooms" defaultValue={q.rooms} required/>
 <label htmlFor="channel">Kanal</label><select id="channel" name="channel" defaultValue={q.channel??'ALL'}>{['ALL','QR','PHONE','IN_PERSON','TRACKING'].map(v=><option value={v} key={v}>{v}</option>)}</select><button>Raporla</button></form>
 {result&&!result.ok&&<p role="alert">Rapor alınamadı. Oda, dönem ve yetkiyi kontrol edin.</p>}
 {report&&<section className="panel"><h2>{report.floor} · {report.shift} · {report.channel}</h2><p>{report.start} – {report.end} ({report.timeZone}) · değerlendirme {report.evaluatedAt}</p><p>Odalar: {report.rooms.join(', ')||'Yok'}</p>{report.missingRooms.length>0&&<p role="alert">Bulunamayan oda: {report.missingRooms.join(', ')}</p>}
 <p>Uygun talep: {report.eligible}</p><p>İlk üstlenme ortancası: {report.medianFirstClaimMs===null?'Veri yok':(report.medianFirstClaimMs/60000).toFixed(2)+' dk'} (n={report.claimed})</p>
 <p>Hedefte çözüm: {report.withinTarget}/{report.targeted} {report.targeted?('· '+(100*report.withinTarget/report.targeted).toFixed(1)+'%'):'· ölçülemez'}</p>
 <p>Yeniden açılan: {report.reopened}/{report.eligible}</p><p>Vardiyada devredilen açık iş: {report.handedOver}</p><p>Şu anda sahipsiz açık: {report.unassigned}</p><p>İlk üstlenme yok: {report.missingFirstClaim}; çözülen: {report.finished}; hedef eksik: {report.missingTarget}</p><p>Geçmiş kanalın kayıtları ve saha tekrar giriş gözlemi ayrı ölçüm kartına yazılır; örneklem yeterliliği otel kararıdır.</p></section>}
 </main>;
}
