'use client';

import { useState, type FormEvent } from 'react';
import type { HotelTimingSettings } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { saveTimingPolicy } from './timing-policy-action';

type Shift = HotelTimingSettings['shifts'][number];
export function effectiveDate(value: string | null, zone: string) {
  if (!value) return 'Kayıtlı başlangıç tarihi yok';
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short', timeZone: zone }).format(new Date(value));
}

export default function ShiftPolicy({ hotelId, settings, changed }: { hotelId: string; settings: HotelTimingSettings; changed: (v: HotelTimingSettings) => void }) {
  const [shifts, setShifts] = useState(settings.shifts);
  const [pending, setPending] = useState(false), [result, setResult] = useState<'success' | 'error' | null>(null);
  const update = (i: number, patch: Partial<Shift>) => setShifts(old => old.map((s, index) => index === i ? { ...s, ...patch } : s));
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId', hotelId); form.set('shifts', JSON.stringify(shifts));
    const response = await saveTimingPolicy(form).catch(() => ({ ok: false as const }));
    if (response.ok) { changed(response.value); setShifts(response.value.shifts); }
    setResult(response.ok ? 'success' : 'error'); setPending(false);
  }
  return <section className="panel" id="shift-policy"><h3>Vardiyalar ve devir muhatapları</h3>
    <p>Otel saati: {settings.timeZone}. Devir ve yönlendirme yetkisi mevcut rol politikasına göre vardiya sorumlusundadır; bu takvim yetki vermez veya otomatik atama yapmaz.</p>
    <p>Son yürürlük: {effectiveDate(settings.shiftEffectiveAt, settings.timeZone)} · {settings.timeZone}</p>
    {!settings.handoverContacts.length && <Feedback kind="empty">Aktif yetkili vardiya sorumlusu yok. Ekip ayarlarından davet edebilirsiniz.</Feedback>}
    <form onSubmit={save}>
      {shifts.map((shift, i) => <fieldset key={i} disabled={pending} className="panel"><legend>Vardiya {i + 1}</legend>
        <Field id={'shift-name-'+i} label="Vardiya adı"><input id={'shift-name-'+i} required maxLength={100} value={shift.name} onChange={e=>update(i,{name:e.target.value})}/></Field>
        <Field id={'shift-start-'+i} label="Başlangıç"><input id={'shift-start-'+i} type="time" required value={shift.startsAt} onChange={e=>update(i,{startsAt:e.target.value})}/></Field>
        <Field id={'shift-end-'+i} label="Bitiş"><input id={'shift-end-'+i} type="time" required value={shift.endsAt} onChange={e=>update(i,{endsAt:e.target.value})}/></Field>
        <Field id={'shift-contact-'+i} label="Devir muhatabı"><select id={'shift-contact-'+i} value={shift.contactUserId??''} onChange={e=>update(i,{contactUserId:e.target.value||null})}><option value="">Belirlenmedi</option>
          {shift.contactUserId && !settings.handoverContacts.some(c=>c.userId===shift.contactUserId) && <option value={shift.contactUserId} disabled>Önceki muhatap artık yetkili değil</option>}
          {settings.handoverContacts.map(c=><option key={c.userId} value={c.userId}>{c.name} · Vardiya sorumlusu</option>)}
        </select></Field>
        <p>Önizleme: {shift.startsAt} – {shift.endsAt}{shift.endsAt < shift.startsAt ? ' (ertesi gün)' : ''}{shift.endsAt===shift.startsAt?' · Başlangıç ve bitiş farklı olmalı.':''} · {settings.timeZone}. Devir muhatabı: {settings.handoverContacts.find(c=>c.userId===shift.contactUserId)?.name??'Belirlenmedi'}</p>
        <Action secondary onClick={()=>setShifts(old=>old.filter((_,index)=>index!==i))}>Vardiyayı kaldır</Action>
      </fieldset>)}
      <Action secondary disabled={pending||shifts.length>=24} onClick={()=>setShifts(old=>[...old,{name:'',startsAt:'',endsAt:'',contactUserId:null}])}>Vardiya ekle</Action>
      <p>Kaydettiğiniz anda yürürlüğe girer; açık iş sahipliği değişmez.</p>
      {result && <Feedback kind={result}>{result==='success'?'Vardiya planı kaydedildi.':'Vardiya saatlerini, adlarını ve güncel yetkili muhatapları kontrol edin.'}</Feedback>}
      <Action type="submit" disabled={pending||shifts.some(s=>!s.name.trim()||!s.startsAt||!s.endsAt||s.startsAt===s.endsAt)}>Vardiya planını kaydet</Action>
    </form>
  </section>;
}
