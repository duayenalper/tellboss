'use client';

import { useState, type FormEvent } from 'react';
import { Action, Feedback, Field } from '../../demo/components';
import { saveNotificationPolicy } from './notification-policy-action';

export default function NotificationPolicy({ hotelId, initial }: { hotelId: string; initial: number | null }) {
  const [value, setValue] = useState(initial?.toString() ?? ''), [pending, setPending] = useState(false), [result, setResult] = useState<'success' | 'error' | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId', hotelId); form.set('minutes', value);
    const response = await saveNotificationPolicy(form).catch(() => ({ ok: false as const }));
    setResult(response.ok ? 'success' : 'error'); setPending(false);
  }
  return <section className="panel"><h2>Gecikme yükseltmesi</h2>
    <form onSubmit={submit}>
      <Field id="escalation-delay" label="İkinci kademe ek hedef süresi (dakika)" hint="İlk hedefi aşan sayılan süreye eklenir. Boşsa yönetici yükseltmesi kapalı; yalnız yeni taleplerde sabitlenir.">
        <input id="escalation-delay" type="number" min={1} max={525600} step={1} value={value} disabled={pending} onChange={(e) => setValue(e.target.value)} />
      </Field>
      {result && <Feedback kind={result}>{result === 'success' ? 'Ayar kaydedildi.' : 'Ayar kaydedilemedi.'}</Feedback>}
      <Action type="submit" disabled={pending}>Yükseltme ayarını kaydet</Action>
    </form>
  </section>;
}
