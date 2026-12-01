import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import type { ManagerDrilldown } from '@tellboss/contracts';
import { hotelDate, TimingSummary } from './timing';
import { staffContext, staffApi } from '../api';
import { errorMessage } from '../messages';
import Queue from './queue';

export const dynamic = 'force-dynamic';
export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ snapshotId?: string; metric?: string; departmentId?: string }> }) {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell home-shell"><h1>İş kuyruğu</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback><Link href="/staff/requests">Yeniden dene</Link></main>;
  const hotel = context.value.selected;
  if (!hotel || !context.value.permissions.includes('requests.read')) redirect('/staff');
  const query=await searchParams;
  if(query.snapshotId) {
    if(!context.value.permissions.includes('reports.read'))redirect('/staff/requests');
    const params=new URLSearchParams({hotelId:hotel.hotelId,snapshotId:query.snapshotId,metric:query.metric??''});
    if(query.departmentId)params.set('departmentId',query.departmentId);
    const result=await staffApi<ManagerDrilldown>('manager/drilldown?'+params.toString());
    if(!result.ok&&result.status===403)redirect('/staff');
    if(!result.ok&&result.status===401)redirect('/staff/login');
    if(!result.ok)return <main className="demo-shell"><h1>Filtreli iş kuyruğu</h1><Feedback kind="error">Sayaç fotoğrafı artık geçerli değil.</Feedback><Link href="/staff/manager">Yöneticiyi yenile</Link></main>;
    const data=result.value;
    const labels={open:'Şu anda açık',late:'Şu anda geciken',opened:'Seçilen günde açılan'};
    return <main className="demo-shell home-shell"><Link href={'/staff/manager?day='+encodeURIComponent(data.day)} className="back-link">Yönetici görünümüne dön</Link>
      <h1>Filtreli iş kuyruğu</h1><p>{hotel.hotelName} · {data.departmentName} · {labels[data.metric]}: <strong>{data.rows.length}</strong></p>
      <p>Seçili gün: {data.day} · Sayaç anı: {hotelDate(data.evaluatedAt,data.timeZone)}. Kayıt seçimi aynı fotoğraftan; satır ayrıntıları günceldir.</p>
      {!data.rows.length&&<Feedback kind="empty">Bu filtrede kayıt yok.</Feedback>}
      {data.rows.map(row=><article className="panel" key={row.id}><h2>Oda {row.room} · {row.category}</h2><p>{row.department} · {row.responsible??'Sahipsiz'} · {{OPEN:'Açık',IN_PROGRESS:'İşlemde',WAITING:'Beklemede',RESOLVED:'Çözüldü',CLOSED:'Kapalı'}[row.status]}</p><TimingSummary timing={row.timing}/><Link prefetch={false} href={'/staff/requests/'+encodeURIComponent(row.id)}>Talep detayını aç</Link></article>)}
    </main>;
  }
  return <Queue key={hotel.hotelId + ':' + context.value.user.id + ':' + hotel.role + ':' + hotel.departmentId} hotelId={hotel.hotelId} hotelName={hotel.hotelName} userId={context.value.user.id} canOpenReception={context.value.permissions.includes('requests.openReception')} canHandover={context.value.permissions.includes('requests.reassign')} />;
}
