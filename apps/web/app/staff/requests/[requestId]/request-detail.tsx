'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { StaffRequestDetail } from '@tellboss/contracts';
import { Action, Feedback, Field, StatusBadge } from '../../../demo/components';
import { resolveRequest, receptionReceipt } from '../actions';
import { channelLabel } from '../queue-views';
import Handover, { HandoverHistory } from './handover';
import Waiting, { LifecycleHistory } from './waiting';
import { hotelDate, TimingSummary } from '../timing';

export default function RequestDetail({ hotelId, hotelName, initial, canShareReceipt }: { hotelId: string; hotelName: string; initial: StaffRequestDetail; canShareReceipt: boolean }) {
  const router = useRouter();
  const [receiptKey, setReceiptKey] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState('');
  const [receiptPending, setReceiptPending] = useState(false);
  const [confirmed, setConfirmed] = useState<StaffRequestDetail | null>(null);
  const [guestMessage, setGuestMessage] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'retry' | 'conflict' | 'success' | 'lost'>('idle');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const row = confirmed ?? initial;
  const date = (value: string | null) => hotelDate(value, row.timing.timeZone);
  const locked = phase === 'sending' || phase === 'retry' || phase === 'conflict';

  async function shareReceipt() {
    setReceiptPending(true); setReceiptError(''); setReceiptKey(null);
    const result = await receptionReceipt(hotelId, row.id).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    setReceiptPending(false);
    if (result.ok && result.value.tracking) setReceiptKey(result.value.tracking.key);
    else setReceiptError('Geçerli takip bağlantısı alınamadı. Resepsiyon üzerinden yardımcı olun.');
  }

  async function resolve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !row.canResolve || phase === 'conflict' || phase === 'lost') return;
    if (!guestMessage.trim()) {
      setError('Misafire açık çözüm mesajı zorunludur.');
      return;
    }
    busy.current = true;
    setPhase('sending'); setError('');
    const form = new FormData();
    form.set('hotelId', hotelId);
    form.set('requestId', row.id);
    form.set('expectedVersion', String(row.version));
    form.set('guestMessage', guestMessage);
    form.set('internalNote', internalNote);
    const result = await resolveRequest(form).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    busy.current = false;
    if (result.ok) {
      setConfirmed(result.value.request);
      setPhase('success');
      return;
    }
    if (result.status === 401 || result.status === 403 || result.status === 404) {
      setPhase('lost');
      router.replace(result.status === 401 ? '/staff/login' : result.status === 403 ? '/staff' : '/staff/requests');
      return;
    }
    if (result.status === 409) {
      setPhase('conflict');
      setError('Talep artık bu metinle çözülemez. Kayıt değiştirilmedi; güncel talebi yeniden açın.');
    } else if (result.status === 400) {
      setPhase('idle');
      setError('Çözüm mesajı ve iç notu kontrol edin (en fazla 1000 karakter).');
    } else {
      setPhase('retry');
      setError('Çözüm onayı alınamadı. Metinler korundu; aynı gönderimi yeniden deneyin.');
    }
  }

  if (phase === 'lost') return <main className="demo-shell guest-shell"><Feedback kind="error">Talep için işlem erişiminiz artık geçerli değil.</Feedback><Link href="/staff">Personel alanına dön</Link></main>;
  return <main className="demo-shell guest-shell">
    <Link prefetch={false} className="back-link" href="/staff/requests">İş kuyruğuna dön</Link>
    <h1>Talep detayı</h1><p>Seçili otel: <strong>{hotelName}</strong></p>
    <section className="panel" aria-busy={phase === 'sending'}>
      <h2>Oda {row.room} · {row.category}</h2>
      <StatusBadge status={row.status === 'OPEN' ? 'open' : row.status === 'IN_PROGRESS' ? 'inProgress' : row.status === 'WAITING' ? 'waiting' : row.status === 'CLOSED' ? 'closed' : 'resolved'} />
      <dl>
        <dt>Departman</dt><dd>{row.department}</dd>
        <dt>Açılış kanalı</dt><dd>{channelLabel[row.channel]}</dd>
        {row.openedByName && <><dt>Kaydı açan personel</dt><dd>{row.openedByName}</dd></>}
        <dt>Sorumlu</dt><dd>{row.responsible ?? 'Sahipsiz'}</dd>
        <dt>Misafirin açıklaması</dt><dd>{row.note ?? '—'}</dd>
        <dt>Misafir dili</dt><dd>{row.language === 'tr' ? 'Türkçe' : 'English'}</dd>
        <dt>Açılış</dt><dd>{date(row.openedAt)}</dd>
        <dt>İlk üstlenme</dt><dd>{date(row.firstClaimedAt)}</dd>
        <dt>Çözüm zamanı</dt><dd>{date(row.resolvedAt)}</dd>
        <dt>İtiraz son tarihi</dt><dd>{date(row.objectionDeadline)}</dd>
        <dt>Otomatik kapanış (kayıtlı)</dt><dd>{row.status === 'RESOLVED' || row.status === 'CLOSED' ? (row.autoCloseEnabled ? 'Etkin' : 'Kapalı') : 'Çözümde belirlenir'}</dd>
        <dt>Gecikme kademeleri (açılışta sabitlenen)</dt><dd>1: {row.delayStageOneEnabled ? 'Tanımlı' : 'Kapalı'} · 2: {row.delayStageTwoEnabled ? 'Tanımlı' : 'Kapalı'}</dd>
        <dt>Kapanış zamanı</dt><dd>{date(row.closedAt)}</dd>
        {row.waitingSince && <><dt>Bekleme başlangıcı</dt><dd>{date(row.waitingSince)}</dd><dt>Sonraki sorumlu</dt><dd>{row.responsible ?? 'Sahipsiz'}</dd><dt>İç bekleme gerekçesi</dt><dd>{row.waitingReason}</dd><dt>Misafire açık açıklama</dt><dd>{row.guestMessage}</dd></>}
      </dl>
      {canShareReceipt && <section aria-label="Misafir takip bağlantısı">
        <Action secondary disabled={receiptPending} onClick={() => void shareReceipt()}>Misafir takip bağlantısını al</Action>
        {receiptError && <Feedback kind="error">{receiptError}</Feedback>}
        {receiptKey && <p><a target="_blank" rel="noopener noreferrer" href={'/guest/track?lang=' + row.language + '#' + receiptKey}>Misafir takip bağlantısını aç</a> · Yalnız ilgili misafirle paylaşın.</p>}
      </section>}
      <section aria-label="Hedef süre hesabı"><h3>Hedef süre hesabı</h3><TimingSummary timing={row.timing} detailed /><Action secondary disabled={locked} onClick={() => window.location.reload()}>Süreleri güncelle</Action></section>
      {phase === 'success' && <Feedback kind="success">Talep çözüldü. Misafir mesajı takip ekranına kaydedildi.</Feedback>}
      {(row.status === 'RESOLVED' || row.status === 'CLOSED') && <dl>
        <dt>Misafire gösterilecek çözüm mesajı</dt><dd>{row.guestMessage ?? '—'}</dd>
        <dt>Yalnız personelin göreceği iç not</dt><dd>{row.internalNote ?? '—'}</dd>
      </dl>}
      {row.canResolve && <form onSubmit={resolve}>
        <Field id="guest-message" label="Misafire gösterilecek çözüm mesajı" hint="Zorunlu. Misafirin takip ekranında görünür. En fazla 1000 karakter.">
          <textarea required id="guest-message" rows={4} maxLength={1000} value={guestMessage} disabled={locked} aria-describedby="guest-message-hint" onChange={(e) => setGuestMessage(e.target.value)} />
        </Field>
        <Field id="internal-note" label="Yalnız personelin göreceği iç not" hint="İsteğe bağlı. Misafire gösterilmez. En fazla 1000 karakter.">
          <textarea id="internal-note" rows={4} maxLength={1000} value={internalNote} disabled={locked} aria-describedby="internal-note-hint" onChange={(e) => setInternalNote(e.target.value)} />
        </Field>
        {error && <Feedback kind="error">{error}</Feedback>}
        {phase === 'sending' && <Feedback kind="loading">Çözüm kaydediliyor…</Feedback>}
        {phase === 'conflict' ? <Action secondary onClick={() => window.location.reload()}>Güncel talebi aç</Action> :
          <Action type="submit" disabled={phase === 'sending'}>{phase === 'sending' ? 'Kaydediliyor…' : phase === 'retry' ? 'Aynı gönderimi yeniden dene' : 'Çözüldü olarak işaretle'}</Action>}
      </form>}
    </section>
    <Handover hotelId={hotelId} row={row} onChanged={setConfirmed} onLost={(status) => {
      setPhase('lost'); router.replace(status === 401 ? '/staff/login' : status === 403 ? '/staff' : '/staff/requests');
    }} />
    <Waiting key={row.id + ':' + row.version} hotelId={hotelId} row={row} onChanged={setConfirmed} onLost={(status) => {
      setPhase('lost'); router.replace(status === 401 ? '/staff/login' : status === 403 ? '/staff' : '/staff/requests');
    }} />
    <HandoverHistory row={row} />
    <LifecycleHistory row={row} />
  </main>;
}
