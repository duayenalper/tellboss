'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { NotificationSnapshot } from '@tellboss/contracts';
import { Action, Feedback } from '../../demo/components';
import { hotelDate } from '../requests/timing';
import { markNotificationRead, readNotifications } from './actions';

const label = { OPENED: 'Yeni talep', ROUTED: 'Yeni kuyruğa yönlendirildi', REASSIGNED: 'Sorumluya atandı', DISPUTED: 'İtirazla yeniden açıldı', CLAIM_LATE: 'İlk üstlenme gecikti', RESOLUTION_LATE: 'Çözüm gecikti' };
const states = { PENDING: 'Bekleyen teslim', DELIVERED: 'Teslim edildi', CANCELLED: 'İptal edildi', FAILED: 'Başarısız · son durum' };
const errors: Record<string, string> = { NO_RECIPIENT: 'Uygun aktif alıcı yok', NO_LONGER_RELEVANT: 'Koşul artık geçerli değil', DELIVERY_TEMPORARY_ERROR: 'Geçici teslim hatası', DELIVERY_PERMANENT_ERROR: 'Kalıcı teslim hatası' };
const isLate = (kind: string) => kind === 'CLAIM_LATE' || kind === 'RESOLUTION_LATE';

export default function NotificationInbox({ hotelId, hotelName }: { hotelId: string; hotelName: string }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<NotificationSnapshot | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<string | null>(null);
  const alive = useRef(false), busy = useRef(false), generation = useRef(0);
  function lost(status: number) {
    if (status !== 401 && status !== 403) return false;
    setSnapshot(null); router.replace(status === 401 ? '/staff/login' : '/staff'); return true;
  }
  async function load(quiet = false) {
    if (busy.current) return;
    const current = ++generation.current;
    if (!quiet) setLoading(true);
    setError('');
    const result = await readNotifications(hotelId).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    if (!alive.current || current !== generation.current) return;
    setLoading(false);
    if (result.ok) setSnapshot(result.value);
    else { setSnapshot(null); if (!lost(result.status)) setError('Bildirimler yüklenemedi. Yeniden deneyin.'); }
  }
  useEffect(() => {
    alive.current = true; void load();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void load(true); }, 30000);
    const onVisible = () => { if (document.visibilityState === 'visible') void load(true); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { alive.current = false; generation.current++; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelId]);
  async function mark(id: string) {
    if (busy.current) return;
    busy.current = true; setPending(id); ++generation.current;
    const result = await markNotificationRead(hotelId, id).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
    if (!alive.current) return;
    busy.current = false; setPending(null);
    if (result.ok || result.status === 404) await load(true);
    else if (!lost(result.status)) setError('Okundu bilgisi kaydedilemedi. Tekrar deneyin.');
  }

  const active = snapshot?.items.filter((item) => item.active && isLate(item.kind)) ?? [];
  const others = snapshot?.items.filter((item) => !item.active || !isLate(item.kind)) ?? [];
  function items(rows: NotificationSnapshot['items']) {
    return rows.map((item) => <article className="panel" key={item.id}>
      <strong>{label[item.kind]}{item.stage === 2 ? ' · Yöneticiye yükseltme' : ''}</strong>
      <p>{item.active ? 'Güncel' : 'Geçmiş'} · {item.readAt ? 'Okundu' : 'Okunmadı'} · {hotelDate(item.deliveredAt, snapshot!.timeZone)}</p>
      <p><Link prefetch={false} href={'/staff/requests/' + encodeURIComponent(item.requestId)}>{item.active ? 'Talep detayını aç' : 'Geçmiş talebi görüntüle'}</Link></p>
      {!item.readAt && <Action secondary disabled={pending !== null} onClick={() => void mark(item.id)}>{pending === item.id ? 'Kaydediliyor…' : 'Okundu işaretle'}</Action>}
    </article>);
  }
  return <main className="demo-shell home-shell">
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön</Link>
    <h1>Bildirimler</h1><p>Seçili otel: <strong>{hotelName}</strong></p>
    <Action secondary disabled={loading || pending !== null} onClick={() => void load()}>Bildirimleri yenile</Action>
    {error && <Feedback kind="error">{error}</Feedback>}
    {loading ? <Feedback kind="loading">Yükleniyor…</Feedback> : snapshot && <>
      <section aria-labelledby="late-heading"><h2 id="late-heading">Aktif gecikmeler</h2>{active.length ? items(active) : <Feedback kind="empty">Aktif gecikme bildirimi yok.</Feedback>}</section>
      <section aria-labelledby="inbox-heading"><h2 id="inbox-heading">İş bildirimleri ve geçmiş</h2>{others.length ? items(others) : <Feedback kind="empty">Bildirim yok.</Feedback>}</section>
      {snapshot.deliveries.length > 0 && <section className="panel"><h2>Teslim izleme (son kayıtlar)</h2><p>Okunma teslimden ayrı tutulur. Geçmiş gecikmeler aktif listeye dahil değildir.</p>
        {snapshot.deliveries.map((job) => <article key={job.id}>
          <h3>{label[job.kind]}{job.stage === 2 ? ' · Yükseltme' : ''}</h3>
          <p>{states[job.state]} · {job.active ? 'Güncel koşul' : 'Geçmiş / geçersiz koşul'} · Deneme: {job.attempts}</p>
          {job.lastError && <p>{errors[job.lastError] ?? 'Teslim hatası'}</p>}
          {job.state === 'PENDING' && <p>Sonraki deneme: {hotelDate(job.nextAttemptAt, snapshot.timeZone)}</p>}
          {job.deliveredAt && <p>Teslim zamanı: {hotelDate(job.deliveredAt, snapshot.timeZone)}</p>}
          <p><Link prefetch={false} href={'/staff/requests/' + encodeURIComponent(job.requestId)}>Talep detayı</Link></p>
        </article>)}
      </section>}
    </>}
  </main>;
}
