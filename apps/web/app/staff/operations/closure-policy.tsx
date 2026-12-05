'use client';

import { useState, type FormEvent } from 'react';
import type { HotelClosurePolicy } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { saveClosurePolicy } from './closure-policy-action';

export default function ClosurePolicy({ hotelId, initial }: { hotelId: string; initial: HotelClosurePolicy }) {
  const [policy,setPolicy] = useState(initial);
  const [value,setValue] = useState(initial.objectionWindowMinutes?.toString() ?? ''), [auto,setAuto] = useState(initial.autoCloseEnabled);
  const [pending,setPending] = useState(false), [result,setResult] = useState<'success'|'error'|null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();setPending(true);setResult(null);
    const form = new FormData();form.set('hotelId',hotelId);form.set('minutes',value);
    if(auto&&value!=='')form.set('auto','on');
    const response=await saveClosurePolicy(form).catch(()=>({ok:false as const}));
    if(response.ok){setPolicy(response.value);setAuto(response.value.autoCloseEnabled);}
    setResult(response.ok?'success':'error');setPending(false);
  }
  return <section className="panel" id="closure-policy"><h2>İtiraz ve otomatik kapanış</h2><form onSubmit={submit}>
    <Field id="closure-window" label="İtiraz penceresi (dakika)" hint="Boşsa süre tanımsız; otomatik kapanış kapalı."><input id="closure-window" type="number" min={1} max={525600} step={1} value={value} disabled={pending} onChange={e=>{setValue(e.target.value);if(!e.target.value)setAuto(false);}}/></Field>
    <label><input type="checkbox" checked={auto&&value!==''} disabled={pending||value===''} onChange={e=>setAuto(e.target.checked)}/> Süre sonunda otomatik kapat</label>
    <div aria-live="polite"><h3>Kaydetmeden önce</h3><p>{value===''?'Misafir çözüme süre sınırı olmadan itiraz edebilir veya onaylayabilir; otomatik kapanış yok.':`Çözümden ${value} dakika sonra itiraz penceresi biter. ${auto?'Yanıt yoksa otomatik kapanır.':'Talep çözüldü durumunda kalır; misafir onaylayabilir veya yeni bağlı talep açabilir.'}`}</p></div>
    <p>Son yürürlük: {policy.effectiveAt?new Date(policy.effectiveAt).toISOString():'Henüz kayıtlı değil'}. Açık işler sonraki çözümde güncel ayarı alır; daha önce çözülmüş işlerin kayıtlı tarihi ve kapanış koşulu değişmez.</p>
    {result&&<Feedback kind={result}>{result==='success'?'Ayar kaydedildi.':'Ayar kaydedilemedi.'}</Feedback>}
    <Action type="submit" disabled={pending}>İtiraz ve kapanış ayarını kaydet</Action>
  </form></section>;
}
