import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { PilotSettings, SupportView } from '@tellboss/contracts';
import { Feedback } from '../../../demo/components';
import { staffApi,staffContext,confirmStaffScope } from '../../api';
import { roleLabels } from '../../messages';
import { savePilot } from './actions';

export const dynamic='force-dynamic';
const stamp=(value:string|null)=>value?new Date(value).toLocaleString('tr-TR',{timeZone:'UTC'})+' UTC':'Belirlenmedi';
export default async function PilotPage({searchParams}:{searchParams:Promise<{result?:string}>}){
 const context=await staffContext();
 if(!context.ok||!context.value.selected||!context.value.permissions.includes('operations.manage'))redirect('/staff');
 const id=context.value.selected.hotelId;
 const [result,support,q]=await Promise.all([staffApi<PilotSettings>('hotel-management/pilot?hotelId='+encodeURIComponent(id)),staffApi<SupportView>('hotel-management/support?hotelId='+encodeURIComponent(id)),searchParams]);
 if(!result.ok)return <main className="demo-shell guest-shell"><Link href="/staff/settings">Otel Ayarları</Link><h1>Destek ve pilot hazırlığı</h1><Feedback kind="error">Bilgiler yüklenemedi.</Feedback><Link href="/staff/settings/pilot">Yeniden dene</Link></main>;
 await confirmStaffScope(id,'operations.manage');
 const s=result.value,current=s.versions[0],p=support.ok?support.value.policy:null;
 const memberOptions=(selected:string|null)=><><option value="">Belirlenmedi</option>{selected&&!s.members.some(m=>m.userId===selected)&&<option value={selected} disabled>Önceki kişi artık aktif değil</option>}{s.members.map(m=><option value={m.userId} key={m.userId}>{m.name} · {roleLabels[m.role]}</option>)}</>;
 return <main className="demo-shell home-shell" key={id}><Link href="/staff/settings">Otel Ayarları</Link><h1>Destek ve pilot hazırlığı</h1><p>Seçili otel: <strong>{context.value.selected.hotelName}</strong></p>
 {q.result&&<Feedback kind={q.result==='ok'?'success':'error'}>{q.result==='ok'?'İşlem kaydedildi.':q.result==='conflict'?'Kayıt veya kaynak kapsam değişti. Güncel bilgileri kontrol edin.':'İşlem tamamlanamadı; kapsam ve aktif üyeleri kontrol edin.'}</Feedback>}
 <section className="panel"><h2>Otel irtibat kişileri</h2><p>Yalnız seçili otelin aktif üyeleri. Son kayıt: {stamp(s.contactsUpdatedAt)}</p>
 <form action={savePilot} key={s.contactsUpdatedAt??'new'}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="contacts"/><input type="hidden" name="expectedUpdatedAt" value={s.contactsUpdatedAt??''}/>
 <label htmlFor="primary">Ana irtibat</label><select id="primary" name="primary" defaultValue={s.primaryContactUserId??''}>{memberOptions(s.primaryContactUserId)}</select>
 <label htmlFor="backup">Yedek irtibat</label><select id="backup" name="backup" defaultValue={s.backupContactUserId??''}>{memberOptions(s.backupContactUserId)}</select>
 <button className="action">İrtibatları kaydet</button></form>
 </section>
 <section className="panel"><h2>Tellboss destek koşulları</h2>
 {!support.ok?<Feedback kind="error">Destek koşulları okunamadı.</Feedback>:<>
 <p>{p?.approved?'Onaylanmış destek koşulları':'İşletme onayı bekliyor; aşağıdaki bilgiler taahhüt değildir.'}</p><p>Kanal: {p?.channel??'Belirlenmedi'} · Saatler: {p?.hours??'Belirlenmedi'}</p><p>Kapsam: {p?.scope??'Belirlenmedi'} · Sorumlu: {p?.owner??'Belirlenmedi'}</p><p>Öncelik ilkeleri: {p?.priorities??'Belirlenmedi'}</p></>}
 <Link className="action" prefetch={false} href="/staff/hotel-management/support">Destek kaydı aç veya takip et</Link></section>
 <section className="panel"><h2>Pilot kapsamı</h2>
 <p>{current? `Sürüm ${current.version} · ${current.approvedAt&&s.currentScopeValid?'Otel kapsamı onaylı':'Yeniden kapsam onayı gerekli'}`:'Henüz kapsam kaydı yok.'}</p>
 {current&&!s.currentScopeValid&&<Feedback kind="error">Oda, vardiya, saat dilimi veya sorumlu değişti. Güncel kapsamı yeniden kaydedin.</Feedback>}
 <p>Otel saat dilimi: {s.timeZone}. Bu onay gerçek kart taraması, uyarı teslimi, vardiya gözlemi, yayın veya ödeme kanıtı değildir.</p>
 <form action={savePilot} key={current?.version??0}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="draft"/><input type="hidden" name="version" value={current?.version??0}/>
 <label htmlFor="floor">Pilot kat / alan</label><input id="floor" name="floor" required maxLength={100} defaultValue={current?.scope.floor??''}/>
 <fieldset><legend>Seçili odalar</legend>{!s.rooms.length&&<p>Aktif oda yok. <Link href="/staff/operations#rooms-heading">Oda ekle</Link></p>}{s.rooms.map(r=><label className="check-field" key={r.id}><input type="checkbox" name="roomIds" value={r.id} defaultChecked={current?.scope.rooms.some(x=>x.id===r.id)??false}/>Oda {r.code}</label>)}</fieldset>
 <fieldset><legend>Vardiyalar</legend>{!s.shifts.length&&<p>Vardiya yok. <Link href="/staff/operations#shift-policy">Vardiya tanımla</Link></p>}{s.shifts.map(x=><label className="check-field" key={x.name}><input type="checkbox" name="shiftNames" value={x.name} defaultChecked={current?.scope.shifts.some(y=>y.name===x.name)??false}/>{x.name} · {x.startsAt}–{x.endsAt}{x.endsAt<x.startsAt?' (ertesi gün)':''}</label>)}</fieldset>
 <label htmlFor="startsOn">Gözlem başlangıç günü</label><input id="startsOn" name="startsOn" type="date" required defaultValue={current?.scope.startsOn}/>
 <label htmlFor="endsOn">Gözlem bitiş günü (dahil)</label><input id="endsOn" name="endsOn" type="date" required defaultValue={current?.scope.endsOn}/>
 <label htmlFor="responsible">Pilot sorumlusu</label><select id="responsible" name="responsibleUserId" required defaultValue={current?.scope.responsibleUserId??''}>{memberOptions(current?.scope.responsibleUserId??null)}</select>
 <button className="action" disabled={!s.rooms.length||!s.shifts.length||!s.members.length}>Kapsamı kaydet</button></form>
 {current&&!current.approvedAt&&s.currentScopeValid&&<form action={savePilot}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="approve"/><input type="hidden" name="version" value={current.version}/><label className="check-field"><input type="checkbox" name="authorized" required/>Bu otel adına kayıtlı kapsam sürümü {current.version} için onay vermeye yetkiliyim.</label><button className="action">Kapsamı onayla</button></form>}
 </section>
 <section className="panel"><h2>Kapsam ve onay geçmişi</h2>{!s.versions.length&&<p>Henüz kayıt yok.</p>}{s.versions.map(v=><details key={v.version} className="scenario-panel" open={v.version===current?.version}><summary>Sürüm {v.version} · {v.approvedAt?'Onaylı':'Onay bekliyor'} · {stamp(v.createdAt)}</summary><p>Alan: {v.scope.floor} · Odalar: {v.scope.rooms.map(r=>r.code).join(', ')}</p><p>Vardiyalar: {v.scope.shifts.map(x=>x.name+' '+x.startsAt+'–'+x.endsAt).join(', ')} · {v.scope.timeZone}</p><p>Gözlem: {v.scope.startsOn} – {v.scope.endsOn} · Sorumlu: {v.scope.responsibleName}</p><p>Onaylayan: {v.approvedByName??'—'} · {stamp(v.approvedAt)}</p></details>)}</section>
 </main>;
}
