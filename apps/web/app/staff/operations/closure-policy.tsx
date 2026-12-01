'use client';

import { useState, type FormEvent } from 'react';
import { Action, Feedback, Field } from '../../demo/components';
import { saveClosurePolicy } from './closure-policy-action';

export default function ClosurePolicy({ hotelId, initial }: { hotelId: string; initial: number | null }) {
  const [value, setValue] = useState(initial?.toString() ?? ''), [pending, setPending] = useState(false), [result, setResult] = useState<'success' | 'error' | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId', hotelId); form.set('minutes', value);
    const response = await saveClosurePolicy(form).catch(() => ({ ok: false as const }));
    setResult(response.ok ? 'success' : 'error'); setPending(false);
  }
  return <section className="panel"><h2>İtiraz ve otomatik kapanış</h2><form onSubmit={submit}>
    <Field id="closure-window" label="İtiraz penceresi (dakika)" hint="Boş bırakılırsa otomatik kapanış kapalı. Yalnız bundan sonra çözülecek talepleri etkiler.">
      <input id="closure-window" type="number" min={1} max={525600} step={1} value={value} disabled={pending} onChange={(e) => setValue(e.target.value)} />
    </Field>
    {result && <Feedback kind={result}>{result === 'success' ? 'Ayar kaydedildi.' : 'Ayar kaydedilemedi.'}</Feedback>}
    <Action type="submit" disabled={pending}>Kapanış ayarını kaydet</Action>
  </form></section>;
}
