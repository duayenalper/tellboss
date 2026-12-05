'use client';

import { useState, type FormEvent } from 'react';
import type { NotificationPolicy as Policy } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { saveNotificationPolicy } from './notification-policy-action';

export default function NotificationPolicy({ hotelId, initial }: { hotelId: string; initial: Policy }) {
  const [policy,setPolicy] = useState(initial);
  const [value,setValue] = useState(initial.escalationDelayMinutes?.toString() ?? '');
  const [first,setFirst] = useState(initial.delayStageOneUserId ?? ''), [second,setSecond] = useState(initial.delayStageTwoUserId ?? '');
  const [pending,setPending] = useState(false), [result,setResult] = useState<'success'|'error'|null>(null);
  const hasFirst = policy.recipients.some(r=>r.role==='SHIFT_SUPERVISOR'&&r.userId===first);
  const hasSecond = hasFirst && value!=='' && policy.recipients.some(r=>r.role==='HOTEL_ADMIN'&&r.userId===second);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId',hotelId); form.set('minutes',value); form.set('first',first); form.set('second',second);
    const response = await saveNotificationPolicy(form).catch(()=>({ok:false as const}));
    if(response.ok)setPolicy(response.value);
    setResult(response.ok?'success':'error'); setPending(false);
  }
  return <section className="panel" id="delay-policy"><h2>Gecikme eşikleri ve bildirim kademeleri</h2>
    <p>Birinci eşik kategori/öncelik için kayıtlı ilk üstlenme veya çözüm hedefidir. Hedef yoksa gecikme uyarısı yoktur.</p>
    <form onSubmit={submit}>
      <Field id="delay-first" label="Birinci kademe · vardiya sorumlusu"><select id="delay-first" disabled={pending} value={first} onChange={e=>setFirst(e.target.value)}><option value="">Kapalı / alıcı yok</option>
        {first&&!hasFirst&&<option value={first} disabled>Önceki alıcı artık yetkili değil</option>}
        {policy.recipients.filter(r=>r.role==='SHIFT_SUPERVISOR').map(r=><option key={r.userId} value={r.userId}>{r.name}</option>)}</select></Field>
      <Field id="escalation-delay" label="İkinci kademe ek hedef süresi (dakika)" hint="İlk hedefi aşan sayılan süreye eklenir; boşsa ikinci kademe kapalı."><input id="escalation-delay" type="number" min={1} max={525600} step={1} value={value} disabled={pending} onChange={e=>setValue(e.target.value)}/></Field>
      <Field id="delay-second" label="İkinci kademe · otel yöneticisi"><select id="delay-second" disabled={pending} value={second} onChange={e=>setSecond(e.target.value)}><option value="">Kapalı / alıcı yok</option>
        {second&&!policy.recipients.some(r=>r.role==='HOTEL_ADMIN'&&r.userId===second)&&<option value={second} disabled>Önceki alıcı artık yetkili değil</option>}
        {policy.recipients.filter(r=>r.role==='HOTEL_ADMIN').map(r=><option key={r.userId} value={r.userId}>{r.name}</option>)}</select></Field>
      <div aria-live="polite"><h3>Kaydetmeden önce</h3><p>Birinci kademe: {hasFirst?'Hedef aşılınca seçili vardiya sorumlusuna':'Kapalı'}.</p><p>İkinci kademe: {hasSecond?`Hedef + ${value} dk aşılınca seçili yöneticiye`:'Kapalı · birinci kademe, ek eşik ve yetkili alıcı gerekli'}.</p><p>Örnek 20 dk hedefte {hasFirst ? 'ilk uyarı 20 dk aşılınca' : 'uyarı yok'}{hasSecond?`, ikinci uyarı ${20+Number(value)} dk aşılınca`:''}; bu örnek otel taahhüdü değildir.</p></div>
      <p>Son yürürlük: {policy.effectiveAt?new Date(policy.effectiveAt).toISOString():'Henüz kayıtlı değil'}. Yalnız yeni taleplerde sabitlenir; eski taleplerin koşulları korunur. Teslim kaydı, saha alındı teyidi değildir.</p>
      {result&&<Feedback kind={result}>{result==='success'?'Ayar kaydedildi.':'Ayar kaydedilemedi; güncel alıcıları ve eşiği kontrol edin.'}</Feedback>}
      <Action type="submit" disabled={pending}>Bildirim kademelerini kaydet</Action>
    </form>
  </section>;
}
