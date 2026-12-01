'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { StaffRequestRow } from '@tellboss/contracts';
import { Action, Feedback, StatusBadge } from '../../demo/components';
import { readQueue, claimRequest } from './actions';
import { TimingSummary, hotelDate } from './timing';
import { activeWork, exceededTargets, queueViews, channelLabel } from './queue-views';

export default function Queue({ hotelId, hotelName, userId, canOpenReception, canHandover }: { hotelId: string; hotelName: string; userId: string; canOpenReception: boolean; canHandover: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState<'waiting' | 'mine' | 'late'>('waiting');
  const [rows, setRows] = useState<StaffRequestRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const busy = useRef(false);
  const generation = useRef(0);
  const mounted = useRef(false);

  function accessLost(status: number) {
    if (status !== 401 && status !== 403) return false;
    setRows(null);
    router.replace(status === 401 ? '/staff/login' : '/staff');
    return true;
  }

  async function load(quiet = false) {
    if (busy.current) return;
    const seq = ++generation.current;
    if (!quiet) { setLoading(true); setRows(null); }
    setError('');
    const response = await readQueue(hotelId).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    if (!mounted.current || generation.current !== seq) return;
    setLoading(false);
    if (response.ok) {
      setRows(response.value);
    } else if (!accessLost(response.status)) { setRows(null); setError('Kuyruk yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.'); }
  }

  useEffect(() => {
    mounted.current = true;
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void load(true); }, 30000);
    const onVisible = () => { if (document.visibilityState === 'visible') void load(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);
    return () => {
      mounted.current = false; generation.current++;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
    };
    // Scope is fixed by the server-provided key; remount on hotel/role change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelId]);

  async function claim(id: string) {
    if (busy.current || loading) return;
    busy.current = true;
    ++generation.current;
    setPending(id);
    setMessage('');
    setError('');
    const result = await claimRequest(hotelId, id).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    if (!mounted.current) return;
    busy.current = false;
    setPending(null);
    if (result.ok) {
      setRows((previous) => previous?.map((row) => row.id === id ? result.value.request : row) ?? null);
      if (result.value.outcome === 'UNAVAILABLE') setError('İş artık üstlenilebilir değil. Güncel sorumlu: ' + (result.value.request.responsible ?? 'Sahipsiz'));
      else { setMessage('İş üzerinize kayıtlı.'); setSelected('mine'); }
    } else if (!accessLost(result.status)) {
      if (result.status === 404) {
        setRows((previous) => previous?.filter((row) => row.id !== id) ?? null);
        setError('İş artık kapsamınızda değil. Kuyruğu yenileyin.');
      } else {
        // Outcome may be unknown. Retry the same row, or reload to see confirmed ownership.
        setError('Üstlenme onayı alınamadı. Aynı işe yeniden dokunabilir veya kuyruğu yenileyebilirsiniz.');
      }
    }
  }

  const views = rows ? queueViews(rows, userId) : null;
  const labels = { waiting: 'Bekleyen işler', mine: 'Benim işlerim', late: 'Geciken işler' };
  const visible = views?.[selected] ?? [];
  const openRows = rows?.filter(activeWork) ?? [];
  return <main className="demo-shell home-shell">
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön / Otel değiştir</Link>
    <h1>İş kuyruğu</h1><p>Seçili otel: <strong>{hotelName}</strong></p>
    {canOpenReception && <p><Link prefetch={false} className="action" href="/staff/requests/new">Oda adına talep aç</Link></p>}
    <p>Bekleyen işler: üstlenilmeyi bekleyen AÇIK/sahipsiz kayıtlar. BEKLEMEDE: iş beklemeye alındı.</p>
    <nav aria-label="İş görünümleri" className="scenario-actions">
      {(Object.keys(labels) as (keyof typeof labels)[]).map((name) => <Action key={name} secondary={selected !== name}
        aria-pressed={selected === name} onClick={() => setSelected(name)}>{labels[name]}{views ? ' (' + views[name].length + ')' : ''}</Action>)}
    </nav>
    <Action secondary disabled={loading || pending !== null} onClick={() => { setMessage(''); void load(); }}>Kuyruğu yenile</Action>
    {message && <Feedback kind="success">{message}</Feedback>}
    {error && <Feedback kind="error">{error}</Feedback>}
    {loading ? <Feedback kind="loading">Kuyruk yükleniyor…</Feedback> : rows === null ? null :
      visible.length === 0 ? <Feedback kind="empty">Bu görünümde iş bulunmuyor.</Feedback> :
      <section aria-label="Talepler" aria-busy={pending !== null} className="queue-list">
        {visible.map((row) => <article className="panel" key={row.id}>
          <h2>Oda {row.room}</h2>
          <p><strong>{row.category}</strong> · {row.department} · {channelLabel[row.channel]}</p>
          {exceededTargets(row).length > 0 && <p className="attention">Aşılan hedef: {exceededTargets(row).join(", ")}</p>}
          <TimingSummary timing={row.timing} />
          <StatusBadge status={row.status === 'OPEN' ? 'open' : row.status === 'IN_PROGRESS' ? 'inProgress' : row.status === 'WAITING' ? 'waiting' : row.status === 'CLOSED' ? 'closed' : 'resolved'} />
          <p>Sorumlu: <strong>{row.responsible ?? 'Sahipsiz'}</strong></p>
          <p><Link prefetch={false} href={'/staff/requests/' + encodeURIComponent(row.id)}>Talep detayını aç</Link></p>
          {row.canClaim && <Action disabled={pending !== null} onClick={() => void claim(row.id)}>{pending === row.id ? 'Üstleniliyor…' : 'Üstlen'}</Action>}
        </article>)}
      </section>}
    {canHandover && rows !== null && <section className="panel"><h2>Vardiya sonu açık işler ve devir özeti</h2>
      <p>Mevcut açık kayıtlar; otomatik vardiya veya atama yoktur.</p>
      {!openRows.length && <Feedback kind="empty">Açık iş yok.</Feedback>}
      {openRows.map((row) => <article key={row.id} className="scenario-panel">
        <h3>Oda {row.room} · {row.category}</h3>
        <p>Durum: {row.status === 'WAITING' ? 'Beklemede' : row.status === 'IN_PROGRESS' ? 'İşlemde' : 'Açık'} · {row.responsible ?? 'Sahipsiz'} · {row.department}</p>
        {row.waitingReason && <p>Bekleme gerekçesi: {row.waitingReason}</p>}
        {row.lastHandover ? <><p>Son devir: {row.lastHandover.fromResponsibleName ?? row.lastHandover.fromDepartmentName ?? 'Sahipsiz'} → {row.lastHandover.toResponsibleName ?? row.lastHandover.toDepartmentName ?? 'Sahipsiz'}</p>
          <p>{hotelDate(row.lastHandover.occurredAt, row.timing.timeZone)} · İşlemi yapan: {row.lastHandover.actorName ?? '—'}{row.lastHandover.reason ? ' · ' + row.lastHandover.reason : ''}</p></> : <p>Henüz devir yok.</p>}
        <Link prefetch={false} href={'/staff/requests/' + encodeURIComponent(row.id)}>Talep detayını aç / Devir işlemi</Link>
      </article>)}
    </section>}
  </main>;
}
