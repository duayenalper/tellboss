import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffApi,staffContext, confirmStaffScope } from '../api';
import type { HotelManagement } from '@tellboss/contracts';
import { manageHotel } from './actions';
export const dynamic='force-dynamic';
export default async function Management({searchParams}:{searchParams:Promise<{result?:string}>}){
 const context=await staffContext();
 if(!context.ok||!context.value.selected||!context.value.permissions.includes('operations.manage'))redirect('/staff');
 const id=context.value.selected.hotelId;
 const result=await staffApi<HotelManagement>('hotel-management?hotelId='+encodeURIComponent(id));
 if(!result.ok)return <main className="demo-shell"><Link href="/staff">Personel alanı</Link><p role="alert">Otel yönetim bilgisi alınamadı.</p></main>;
  await confirmStaffScope(id, 'operations.manage');
 const h=result.value,q=await searchParams;
 const display=(date:string|null)=>date?new Date(date).toLocaleString('tr-TR',{timeZone:'UTC'})+' UTC':'Belirlenmedi';
 return <main className="demo-shell home-shell" key={id}><Link href="/staff/settings" prefetch={false}>Otel Ayarları</Link><h1>Müşteri ve otel yönetimi</h1><h2>{h.name}</h2><p><Link href="/staff/hotel-management/support">Destek ve müdahale kayıtları</Link></p>
 {q.result&&<p role="status">{q.result==='ok'?'İşlem kaydedildi.':q.result==='export-failed'?'Veri aktarımı başarısız; yeniden deneyin.':'İşlem tamamlanamadı. Yetki ve girdileri kontrol edin.'}</p>}
 <section className="panel" id="data-and-closure"><h3>Hizmet, veri teslimi ve kapanış durumu</h3><p>Paket: {h.servicePackage??'Tanımlanmadı'}</p><p>Durum: {h.accessEndedAt?'Erişim sona erdi':h.closureRequestedAt?'Kapanış talebi bekliyor':'Aktif'}</p>
 <p>Kapanış isteği: {display(h.closureRequestedAt)}</p><p>Son veri aktarımı hazırlığı: {display(h.exportPreparedAt)}</p><p>Veri teslim teyidi: {display(h.deliveryConfirmedAt)}</p><p>Erişim bitişi: {display(h.accessEndedAt)}</p><p>Planlanan silme: {display(h.plannedDeletionAt)}</p>
 <p>JSON dosyasını güvenli alanda saklayın ve işletmeciye teslim aldığınızı teyit edin. Erişim, teslim teyidinden sonra yetkili işletmeci kapanışı yürürlüğe aldığında biter; bunun için belirlenmiş bir tarih yoksa süre uydurulmaz.</p>
 <Link prefetch={false} href={'/staff/privacy/export?hotelId='+encodeURIComponent(id)+'&from=management'}>Otel verisini indir (JSON)</Link>
 {!h.closureRequestedAt&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="closure"/><label htmlFor="closure-reason">Kapanış talebi gerekçesi</label><textarea id="closure-reason" name="reason" required maxLength={500}/><button>Kapanış talebi oluştur</button></form>}</section>
 <section className="panel" id="offers"><h3>Teklifler ve kabul</h3>
 {!h.offers.length&&<p>Bu otele sunulmuş veya bağlanmış teklif yok. Ticari koşullar henüz belirlenmedi.</p>}
 {h.offers.map(o=><article className="panel" key={o.id}><h4>Teklif · sürüm {o.version}</h4>
 <p>Durum: {o.state==='ACCEPTED'?'Kabul edildi':o.state==='EXPIRED'?'Süresi doldu':'Kabul bekliyor'} · Kabul tarihi: {display(o.acceptedAt)}</p>
 <dl><dt>Kapsam</dt><dd>{o.terms.scope}</dd><dt>Kurulum</dt><dd>{o.terms.installation}</dd><dt>Kurulum bedeli</dt><dd>{o.terms.setupAmount} {o.terms.currency}</dd><dt>Dönemsel bedel</dt><dd>{o.terms.recurringAmount} {o.terms.currency} / {o.terms.unit}</dd><dt>Dönem</dt><dd>{o.terms.period}</dd><dt>Destek kanalı / saatleri (teklif koşulu)</dt><dd>{o.terms.supportChannel} · {o.terms.supportHours}</dd><dt>Geçerlilik</dt><dd>{display(o.terms.validUntil)}</dd></dl>
 {o.canAccept&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="offer-accept"/><input type="hidden" name="offerId" value={o.id}/><label><input type="checkbox" required name="authorized"/> Bu otel adına bu teklif sürümünü kabul etmeye yetkiliyim.</label><button className="action">Teklif sürümünü kabul et</button></form>}
 </article>)}
 <p>Kabul ödeme teyidi veya hizmet hakkı oluşturmaz. Yeni sürüm eski kabulü değiştirmez; fiyat yalnız işletmeci tarafından tanımlanır.</p></section>
 <section className="panel" id="subscription"><h3>Abonelik ve tahsilat</h3>
 <p>Ücretli hizmet hakkı: {h.billing.activePeriodId?'Yürürlükte':'Yürürlükte teyitli dönem yok'}. Otelin operasyon erişimi ve kapanış durumu ayrıdır.</p>
 {!h.billing.agreements.length&&<p>Kabul edilmiş teklif henüz otele bağlanmadı.</p>}
 {h.billing.agreements.map(a=><p key={a.id}>Teklif sürümü {a.version} · {a.periodLabel} · Dönemsel {a.recurringAmount} {a.currency} · Kurulum {a.setupAmount} {a.currency}{!h.billing.periods.some(p=>p.agreementId===a.id)?' · Ödeme teyit bekliyor; dönem tarihleri eksik':''}</p>)}
 {h.billing.periods.map(p=><article key={p.id}><h4>{display(p.startsAt)} – {display(p.endsAt)}</h4><p>Kurulum: {p.setupAmount} {p.currency} · Dönemsel: {p.recurringAmount} {p.currency}</p><p>Vade: {display(p.dueAt)} · Ödeme: {p.paymentStatus==='CONFIRMED'?'Teyitli':p.paymentStatus==='REVIEW'?'İnceleme bekliyor':'Teyit bekliyor'}{p.overdue?' · Vadesi geçti':''}</p>
 <p>Hizmet hakkı: {h.billing.activePeriodId===p.id?'Aktif':p.activatedAt?'Teyitli, tarih aralığı dışında':'Açılmadı'}</p>{p.cancelRequestedAt&&<p>Dönem sonu iptal talebi: {display(p.endsAt)} tarihine kadar teyitli hizmet. Otel verisi silinmez.</p>}
 <h5>Ödeme geçmişi</h5>
 {!h.billing.payments.some(x=>x.periodId===p.id)&&<p>Ödeme kaydı yok.</p>}
 {h.billing.payments.filter(x=>x.periodId===p.id).map(x=><p key={x.id}>{display(x.receivedAt)} · {x.amount} {x.currency} · {x.state==='CONFIRMED'?'Teyitli':'İnceleme'}</p>)}
 {(['PAYMENT_REVIEW','RENEWAL'] as const).map(kind=>{
  const requested=h.events.some(e=>e.kind===kind+'_REQUESTED'&&e.result===p.id);
  const eligible=kind==='PAYMENT_REVIEW'||(p.activatedAt&&!p.cancelRequestedAt&&h.billing.periods.at(-1)?.id===p.id);
  return requested?<p key={kind}>{kind==='PAYMENT_REVIEW'?'Ödeme inceleme':'Yenileme'} isteği kaydedildi; işletmeci değerlendirecek.</p>:eligible?<form action={manageHotel} key={kind}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="billing-request"/><input type="hidden" name="periodId" value={p.id}/><input type="hidden" name="kind" value={kind}/><label htmlFor={kind+p.id}>{kind==='PAYMENT_REVIEW'?'Ödeme inceleme gerekçesi':'Yenileme isteği'}</label><textarea id={kind+p.id} name="reason" required maxLength={500}/><button>{kind==='PAYMENT_REVIEW'?'Ödeme incelemesi iste':'Yenileme iste'}</button></form>:null;
 })}
 {h.billing.cancellationPeriodId===p.id&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="subscription-cancel"/><input type="hidden" name="periodId" value={p.id}/><button>Dönem sonunda iptal talebi oluştur</button></form>}</article>)}
 <p>Gecikme ve dönem bitişi otomatik askıya alma veya ek süre kararı değildir. Ödeme teyidi yetkili işletmeci tarafından yapılır.</p></section>
 <section className="panel" id="admin-transfer"><h3>Yönetici devri</h3><p>Mevcut yönetici yeni yönetici davetini kabul edene kadar aktif kalır.</p><Link href="/staff/invitations">Yeni yönetici davet et</Link><ul>{h.managers.map(m=><li key={m.userId}>{m.name}</li>)}</ul>
 {h.managers.length>=2&&<form action={manageHotel}><input type="hidden" name="hotelId" value={id}/><input type="hidden" name="operation" value="transfer"/><label htmlFor="from">Görevi bırakacak yönetici</label><select id="from" name="fromUserId" required>{h.managers.map(m=><option key={m.userId} value={m.userId}>{m.name}</option>)}</select><label htmlFor="to">Devralan aktif yönetici</label><select id="to" name="toUserId" required>{h.managers.map(m=><option key={m.userId} value={m.userId}>{m.name}</option>)}</select><label htmlFor="transfer-reason">Devir gerekçesi</label><textarea id="transfer-reason" name="reason" required maxLength={500}/><button>Yönetici devrini tamamla</button></form>}</section>
 <section className="panel"><h3>Son işletim kayıtları</h3><ul>{h.events.map(e=><li key={e.id}>{display(e.occurredAt)} · {e.kind} · {e.reason} · {e.result} · işlem yapan: {e.actorUserId}</li>)}</ul></section></main>;
}
