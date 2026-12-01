'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { StaffRequestDetail } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../../demo/components';
import { changeWait } from '../actions';

const labels = { WAIT_STARTED: 'Bekleme başladı', WAIT_ENDED: 'Bekleme sona erdi', RESOLVED: 'Çözüldü', DISPUTED: 'Misafir itirazı', CLOSED_APPROVED: 'Misafir onayıyla kapandı', CLOSED_AUTO: 'Süre sonunda kapandı' };
export function LifecycleHistory({ row }: { row: StaffRequestDetail }) {
  if (!row.lifecycleHistory.length) return null;
  return <section className="panel"><h2>Durum geçmişi</h2><ol>{row.lifecycleHistory.map((event, index) => <li key={index}>
    <strong>{labels[event.type]}</strong> · <time dateTime={event.occurredAt}>{new Date(event.occurredAt).toLocaleString('tr-TR', { timeZone: row.timing.timeZone, timeZoneName: 'short' })}</time>
    {event.actorName && <p>İşlemi yapan: {event.actorName}</p>}
    {event.reason && <p>Gerekçe: {event.reason}</p>}
    {event.guestMessage && <p>Misafire açık mesaj: {event.guestMessage}</p>}
    {event.internalNote && <p>İç not: {event.internalNote}</p>}
  </li>)}</ol></section>;
}

export default function Waiting({ hotelId, row, onChanged, onLost }: { hotelId: string; row: StaffRequestDetail; onChanged: (row: StaffRequestDetail) => void; onLost: (status: number) => void }) {
  const [reason, setReason] = useState(''), [message, setMessage] = useState('');
  const [pending, setPending] = useState(false), [error, setError] = useState('');
  const busy = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || (!row.canWait && !row.canResume) || (row.canWait && (!reason.trim() || !message.trim()))) return;
    busy.current = true; setPending(true); setError('');
    const form = new FormData();
    form.set('hotelId', hotelId); form.set('requestId', row.id); form.set('expectedVersion', String(row.version));
    form.set('action', row.canWait ? 'wait' : 'resume'); form.set('reason', reason); form.set('guestMessage', message);
    const result = await changeWait(form).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    busy.current = false; setPending(false);
    if (result.ok) { onChanged(result.value.request); if (result.value.outcome === 'STALE') setError('Durum değişti. Güncel kayıt gösteriliyor.'); }
    else if ([401,403,404].includes(result.status)) onLost(result.status);
    else setError('İşlem onaylanamadı. Aynı işlemi yeniden deneyin.');
  }
  if (!row.canWait && !row.canResume) return null;
  return <section className="panel"><h2>Bekleme ve devam</h2><p>İş sorumlusu: {row.responsible}. Sahiplik değişmez.</p><form onSubmit={submit}>
    {row.canWait && <>
      <Field id="wait-reason" label="Yalnız personele açık bekleme gerekçesi"><textarea id="wait-reason" required maxLength={500} value={reason} disabled={pending} onChange={(e) => setReason(e.target.value)} /></Field>
      <Field id="wait-message" label="Misafire gösterilecek bekleme açıklaması"><textarea id="wait-message" required maxLength={500} value={message} disabled={pending} onChange={(e) => setMessage(e.target.value)} /></Field>
    </>}
    {error && <Feedback kind="error">{error}</Feedback>}
    <Action type="submit" disabled={pending}>{pending ? 'Kaydediliyor…' : row.canWait ? 'Beklemeye al' : 'İşe devam et'}</Action>
  </form></section>;
}
