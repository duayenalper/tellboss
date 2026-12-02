import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ManagerMetric, ManagerSnapshot } from '@tellboss/contracts';
import { staffApi, staffContext, confirmStaffScope } from '../api';
import { Feedback } from '../../demo/components';
import { hotelDate } from '../requests/timing';

export const dynamic = 'force-dynamic';
const labels = { open: 'Şu anda açık', late: 'Şu anda geciken', opened: 'Seçilen günde açılan' };
export default async function ManagerPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const context=await staffContext();
  if(!context.ok&&context.status===401)redirect('/staff/login');
  if(!context.ok)return <main className="demo-shell"><Feedback kind="error">Oturum kontrol edilemedi.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const hotel=context.value.selected;
  if(!hotel||!context.value.permissions.includes('reports.read'))redirect('/staff');
  const {day}=await searchParams;
  const result=await staffApi<ManagerSnapshot>('manager/snapshot',{method:'POST',body:{hotelId:hotel.hotelId,...(typeof day==='string'&&day?{day}:{})}});
  if(!result.ok&&result.status===403)redirect('/staff');
  if(!result.ok&&result.status===401)redirect('/staff/login');
  if(!result.ok)return <main className="demo-shell"><h1>Yönetici görünümü</h1><Feedback kind="error">Sayaçlar alınamadı. Tarihi kontrol edin.</Feedback><Link href="/staff/manager">Yeniden dene</Link></main>;
  await confirmStaffScope(hotel.hotelId, 'reports.read');
  const snapshot=result.value;
  function path(metric:ManagerMetric,departmentId:string|null){
    const q=new URLSearchParams({snapshotId:snapshot.id,metric});
    if(departmentId)q.set('departmentId',departmentId);
    return '/staff/requests?'+q.toString();
  }
  return <main className="demo-shell home-shell" key={hotel.hotelId}>
    <Link href="/staff" className="back-link">Personel alanına dön / Otel değiştir</Link>
    <h1>Yönetici görünümü</h1><p><Link href="/staff/manager/pilot">Pilot ölçüm raporu</Link></p><p>Seçili otel: <strong>{hotel.hotelName}</strong></p>
    <form method="get" action="/staff/manager" className="panel">
      <label htmlFor="manager-day">Açılış dönemi (otel yerel günü)</label>
      <input id="manager-day" type="date" name="day" defaultValue={snapshot.day} required />
      <button className="action" type="submit">Görünümü güncelle</button>
    </form>
    <p>Değerlendirme anı: {hotelDate(snapshot.evaluatedAt,snapshot.timeZone)} · {snapshot.timeZone}</p>
    <p>Anlık açık/geciken işler günle sınırlı değildir. Dönem sayısı seçili yerel günde açılmış benzersiz kayıtları sayar. Departman güncel hedef kuyruğudur.</p>
    {snapshot.groups.map(group=><section className="panel" key={group.departmentId??'all'}><h2>{group.departmentName}</h2>
      {(Object.keys(labels) as ManagerMetric[]).map(metric=><p key={metric}><Link prefetch={false} href={path(metric,group.departmentId)}>{labels[metric]}: {group[metric]}</Link></p>)}
    </section>)}
  </main>;
}
