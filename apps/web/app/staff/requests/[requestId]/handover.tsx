'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { StaffRequestDetail } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../../demo/components';
import { changeOwnership } from '../actions';

type Intent = { action: 'route' | 'reassign'; targetId: string; reason: string; expectedVersion: number; operationKey: string };
const labels = { ROUTED: 'Yönlendirildi', REASSIGNED: 'Devredildi / atandı', RECLAIMED: 'Yeniden üstlenildi', CLAIMED: 'İlk üstlenme' };

export function HandoverHistory({ row }: { row: StaffRequestDetail }) {
  if (!row.handoverHistory.length) return null;
  return <section className="panel"><h2>Sahiplik geçmişi</h2>
    <ol>{row.handoverHistory.map((event, index) => <li key={index}>
      <strong>{labels[event.type]}</strong> · <time dateTime={event.occurredAt}>{new Date(event.occurredAt).toLocaleString('tr-TR', { timeZone: row.timing.timeZone, timeZoneName: 'short' })}</time>
      <p>İşlemi yapan: {event.actorName ?? '—'}</p>
      {event.fromDepartmentName && <p>Departman: {event.fromDepartmentName} → {event.toDepartmentName}</p>}
      <p>Sorumlu: {event.fromResponsibleName ?? 'Sahipsiz'} → {event.toResponsibleName ?? (event.type === 'CLAIMED' ? event.actorName ?? '—' : 'Sahipsiz')}</p>
      {event.reason && <p>Gerekçe: {event.reason}</p>}
    </li>)}</ol>
  </section>;
}

export default function Handover({ hotelId, row, onChanged, onLost }: {
  hotelId: string; row: StaffRequestDetail; onChanged: (row: StaffRequestDetail) => void; onLost: (status: number) => void;
}) {
  const [selectedAction, setAction] = useState<'route' | 'reassign'>(row.routeTargets.length ? 'route' : 'reassign');
  const [targetId, setTargetId] = useState('');
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const inFlight = useRef(false);
  const intent = useRef<Intent | null>(null);
  const locked = pending || retry;
  const action = selectedAction === 'route' && !row.routeTargets.length ? 'reassign' : selectedAction === 'reassign' && !row.reassignTargets.length ? 'route' : selectedAction;
  const routeTarget = row.routeTargets.find((target) => target.id === targetId);
  const reassignTarget = row.reassignTargets.find((target) => target.id === targetId);
  const target = action === 'route' ? routeTarget : reassignTarget;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || !target || !reason.trim()) return;
    const command = intent.current ?? { action, targetId, reason, expectedVersion: row.version,
      operationKey: Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('') };
    intent.current = command; inFlight.current = true; setPending(true); setFeedback(null);
    const form = new FormData();
    form.set('hotelId', hotelId); form.set('requestId', row.id);
    for (const [key, value] of Object.entries(command)) form.set(key, String(value));
    const result = await changeOwnership(form).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    inFlight.current = false; setPending(false);
    if (result.ok) {
      intent.current = null; setRetry(false); setTargetId(''); setReason('');
      onChanged(result.value.request);
      setFeedback(result.value.outcome === 'STALE' ? { kind: 'error', text: 'Talep başka bir işlemle değişti. Güncel durum gösteriliyor; yeni karar verin.' }
        : { kind: 'success', text: 'Sahiplik değişikliği kaydedildi.' });
    } else if ([401, 403, 404].includes(result.status)) onLost(result.status);
    else if (result.status >= 500) {
      setRetry(true); setFeedback({ kind: 'error', text: 'Onay alınamadı. Aynı kararı yeniden gönderin.' });
    } else {
      intent.current = null; setRetry(false);
      setFeedback({ kind: 'error', text: 'İşlem uygulanamadı. Hedef veya durum değişmiş olabilir; güncel talebi yeniden açın.' });
    }
  }

  if (!row.routeTargets.length && !row.reassignTargets.length) return feedback ? <Feedback kind={feedback.kind}>{feedback.text}</Feedback> : null;
  return <section className="panel"><h2>Yönlendirme ve yeniden atama</h2>
    <form onSubmit={submit} aria-busy={pending}>
      <Field id="handover-action" label="İşlem">
        <select id="handover-action" value={action} disabled={locked} onChange={(e) => { setAction(e.target.value as Intent['action']); setTargetId(''); }}>
          {row.routeTargets.length > 0 && <option value="route">Başka departmana yönlendir</option>}
          {row.reassignTargets.length > 0 && <option value="reassign">Aynı departmanda devret / ata</option>}
        </select>
      </Field>
      <Field id="handover-target" label={action === 'route' ? 'Yeni departman' : 'Yeni sorumlu'}>
        <select required id="handover-target" value={targetId} disabled={locked} onChange={(e) => setTargetId(e.target.value)}>
          <option value="">Seçiniz</option>
          {(action === 'route' ? row.routeTargets : row.reassignTargets).map((target) => <option key={target.id} value={target.id}>{target.name}</option>)}
        </select>
      </Field>
      {routeTarget && action === 'route' && <p>Yeni kuyruk: <strong>{routeTarget.name}</strong>. {routeTarget.keepsOwner ? 'Mevcut sorumlu devam eder.' : 'Mevcut sahiplik kaldırılır; açık ve üstlenilebilir olur.'}</p>}
      {reassignTarget && action === 'reassign' && <p>{row.responsible ?? 'Sahipsiz'} → <strong>{reassignTarget.name}</strong>. {row.status === 'WAITING' ? 'Beklemede durumu korunacak.' : 'Durum işlemde olacak.'}</p>}
      <Field id="handover-reason" label="Gerekçe" hint="Zorunlu, yalnız personel görür (en fazla 500 karakter).">
        <textarea required id="handover-reason" maxLength={500} value={reason} disabled={locked} onChange={(e) => setReason(e.target.value)} />
      </Field>
      {feedback && <Feedback kind={feedback.kind}>{feedback.text}</Feedback>}
      <Action type="submit" disabled={pending || !target || !reason.trim()}>{pending ? 'Kaydediliyor…' : retry ? 'Aynı kararı yeniden gönder' : 'Değişikliği onayla'}</Action>
    </form>
  </section>;
}
