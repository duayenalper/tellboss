'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { StaffRequestRow } from '@tellboss/contracts';
import { Action, Feedback, StatusBadge } from '../../demo/components';
import { readQueue, claimRequest } from './actions';

function elapsed(openedAt: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(openedAt)) / 60000));
  return minutes < 60 ? minutes + ' dk' : Math.floor(minutes / 60) + ' sa ' + minutes % 60 + ' dk';
}

export default function Queue({ hotelId, hotelName }: { hotelId: string; hotelName: string }) {
  const router = useRouter();
  const [rows, setRows] = useState<StaffRequestRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const busy = useRef(false);
  const generation = useRef(0);
  const mounted = useRef(false);

  function accessLost(status: number) {
    if (status !== 401 && status !== 403) return false;
    setRows(null);
    router.replace(status === 401 ? '/staff/login' : '/staff');
    return true;
  }

  async function load() {
    if (busy.current) return;
    const seq = ++generation.current;
    setLoading(true);
    setRows(null);
    setError('');
    const response = await readQueue(hotelId).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    if (!mounted.current || generation.current !== seq) return;
    setLoading(false);
    if (response.ok) {
      setRows(response.value);
      setNow(Date.now());
    } else if (!accessLost(response.status)) setError('Kuyruk yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.');
  }

  useEffect(() => {
    mounted.current = true;
    void load();
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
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
      if (result.value.outcome === 'UNAVAILABLE') setError('İş artık üstlenilebilir değil. Güncel sorumlu satırda gösteriliyor.');
      else setMessage('İş üzerinize kayıtlı.');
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

  return <main className="demo-shell home-shell">
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön / Otel değiştir</Link>
    <h1>İş kuyruğu</h1><p>Seçili otel: <strong>{hotelName}</strong></p>
    <Action secondary disabled={loading || pending !== null} onClick={() => { setMessage(''); void load(); }}>Kuyruğu yenile</Action>
    {message && <Feedback kind="success">{message}</Feedback>}
    {error && <Feedback kind="error">{error}</Feedback>}
    {loading ? <Feedback kind="loading">Kuyruk yükleniyor…</Feedback> : rows === null ? null :
      rows.length === 0 ? <Feedback kind="empty">Kapsamınızda iş bulunmuyor.</Feedback> :
      <section aria-label="Talepler" aria-busy={pending !== null} className="queue-list">
        {rows.map((row) => <article className="panel" key={row.id}>
          <h2>Oda {row.room}</h2>
          <p><strong>{row.category}</strong> · {row.department}</p>
          <p>Açılıştan beri: {elapsed(row.openedAt, now)}</p>
          <StatusBadge status={row.status === 'OPEN' ? 'open' : row.status === 'IN_PROGRESS' ? 'inProgress' : row.status === 'WAITING' ? 'waiting' : row.status === 'CLOSED' ? 'closed' : 'resolved'} />
          <p>Sorumlu: <strong>{row.responsible ?? 'Sahipsiz'}</strong></p>
          <p><Link prefetch={false} href={'/staff/requests/' + encodeURIComponent(row.id)}>Talep detayını aç</Link></p>
          {row.canClaim && <Action disabled={pending !== null} onClick={() => void claim(row.id)}>{pending === row.id ? 'Üstleniliyor…' : 'Üstlen'}</Action>}
        </article>)}
      </section>}
  </main>;
}
