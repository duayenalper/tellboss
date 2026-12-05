import Link from 'next/link';
import { redirect } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { staffContext,staffApi, confirmStaffScope } from '../../api';
import type { SupportView } from '@tellboss/contracts';
import { supportAction } from './actions';
import SupportOpenForm from './open-form';
export const dynamic='force-dynamic';
const kind:Record<string,string>={OUTAGE:'Kesinti',WRONG_ROOM:'Yanlış odaya yönlendirme',ACCESS:'Erişim sorunu',CHANGE:'Değişiklik talebi'};
const priority:Record<string,string>={LOW:'Düşük',NORMAL:'Normal',HIGH:'Yüksek',URGENT:'Acil'};
const state:Record<string,string>={OPEN:'Açık',ASSIGNED:'Sorumlu atandı / müdahale sürüyor',AWAITING_CONFIRMATION:'Çözüm uygulandı · otel teyidi bekleniyor',CONFIRMED:'Otel çözümü teyit etti'};
const events:Record<string,string>={OPENED:'Açıldı',ASSIGN:'Sorumlu atandı',INTERVENE:'Müdahale kaydedildi',RESOLVE:'Çözüm uygulandı',CONFIRM:'Otel teyidi',CLASSIFY:'Yönlendirildi'};
export default async function SupportPage({searchParams}:{searchParams:Promise<{result?:string}>}){
 const context=await staffContext();if(!context.ok||!context.value.selected||!context.value.permissions.includes('operations.manage'))redirect('/staff');
 const id=context.value.selected.hotelId,result=await staffApi<SupportView>('hotel-management/support?hotelId='+encodeURIComponent(id)),q=await searchParams;
 if(!result.ok)return <main className="demo-shell"><Link href="/staff/hotel-management">Otel yönetimi</Link><p role="alert">Destek kaydı alınamadı.</p></main>;
  await confirmStaffScope(id, 'operations.manage');
 const {policy,cases}=result.value;
 return <main className="demo-shell home-shell" key={id}><Link href="/staff/hotel-management">Otel yönetimi</Link><h1>Destek ve müdahale kayıtları</h1><p>{context.value.selected.hotelName}</p>
 {q.result&&<p role="status">{q.result==='ok'?'İşlem kaydedildi.':q.result==='conflict'?'İşlem uygun değil veya kayıt değişti; güncel kaydı kontrol edin.':'İşlem tamamlanamadı.'}</p>}
 <section className="panel"><h2>Tellboss destek koşulları</h2><p><Link href="/staff/settings/pilot" prefetch={false}>Otelin ana/yedek irtibatları ve pilot kapsamı</Link></p><p>{policy?.approved?'Onaylanmış destek koşulları':'Destek koşulları onay bekliyor; aşağıdaki değerler taahhüt değildir.'}</p>
 <p>Sorumlu: {policy?.owner??'Belirlenmedi'}</p><p>Kapsam: {policy?.scope??'Belirlenmedi'}</p><p>Kanal: {policy?.channel??'Belirlenmedi'}</p><p>Saatler: {policy?.hours??'Belirlenmedi'}</p><p>Öncelik ilkeleri: {policy?.priorities??'Belirlenmedi'}</p></section>
 <section className="panel"><h2>Destek bildirimi aç</h2><SupportOpenForm key={id} hotelId={id} initialKey={randomUUID()}/></section>
 {!cases.length&&<p>Destek kaydı yok.</p>}
 {cases.map(c=><section className="panel" key={c.id}><h2>{kind[c.kind]??c.kind}</h2><p>{c.impact}</p><p>Öncelik: {priority[c.priority]??c.priority} · Sorumlu: {c.owner??'Atanmadı'}</p><p>Durum: {state[c.state]??c.state}</p>
 {c.classification&&<p>Yönlendirme: {c.classification==='CONFIGURATION'?<Link href="/staff/operations">Otel yapılandırması</Link>:'Ürün geliştirme işi'}</p>}
 <ol>{c.events.map(e=><li key={e.id}>{new Date(e.occurredAt).toLocaleString('tr-TR',{timeZone:'UTC'})} UTC · {events[e.kind]??e.kind} · {e.actorKind==='HOTEL'?'Otel yetkilisi':'İşletmeci'} · {e.summary}</li>)}</ol>
 {c.state==='AWAITING_CONFIRMATION'&&<form action={supportAction}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="action" value="confirm"/><input type="hidden" name="caseId" value={c.id}/><input type="hidden" name="expectedVersion" value={c.version}/><input type="hidden" name="operationKey" value={randomUUID()}/><button>Çözümü teyit ettim</button></form>}</section>)}</main>;
}
