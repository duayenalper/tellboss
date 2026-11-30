'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Action, Feedback, Field, StatusBadge, type Status } from '../components';

type Job = {
  id: string; room: string; category: string; department: string; openedAt: string;
  elapsed: string; status: Status; owner: string | null; handoffPending: boolean;
  nextOwner: string; reason: string; internalNote: string;
};

const initialJobs: Job[] = [
  {
    id: 'DEMO-101', room: '204', category: 'Havlu isteği', department: 'Kat hizmetleri',
    openedAt: '14:42', elapsed: '8 dk', status: 'open', owner: null, handoffPending: false,
    nextOwner: 'Kat hizmetleri · Görevli A', reason: '',
    internalNote: 'Sentetik kayıt: iki havlu isteniyor.',
  },
  {
    id: 'DEMO-102', room: '208', category: 'Klima arızası', department: 'Teknik servis',
    openedAt: '14:05', elapsed: '45 dk', status: 'inProgress', owner: 'Teknik servis · Görevli A',
    handoffPending: true, nextOwner: 'Teknik servis · Görevli B',
    reason: 'Vardiya değişimi; arıza henüz giderilmedi.',
    internalNote: 'Sentetik kayıt: cihaz kontrol edildi, çözüm bekliyor.',
  },
];

type QueueState = 'ready' | 'loading' | 'error' | 'empty';

export default function ShiftDemo() {
  const [jobs, setJobs] = useState(initialJobs);
  const [queueState, setQueueState] = useState<QueueState>('ready');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nextOwner, setNextOwner] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState(false);
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailTitle = useRef<HTMLHeadingElement>(null);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const job = jobs.find((item) => item.id === selectedId);

  useEffect(() => {
    if (selectedId) detailTitle.current?.focus();
  }, [selectedId]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function selectJob(item: Job) {
    setSelectedId(item.id);
    setNextOwner(item.nextOwner);
    setReason(item.reason);
    setFormError(false);
    setNotice('');
  }

  function backToQueue() {
    const previousId = selectedId;
    setSelectedId(null);
    if (previousId) requestAnimationFrame(() => rowRefs.current.get(previousId)?.focus());
  }

  function loadQueue(result: 'ready' | 'error' | 'empty') {
    if (timer.current) clearTimeout(timer.current);
    setSelectedId(null);
    setQueueState('loading');
    setNotice('');
    timer.current = setTimeout(() => { setQueueState(result); timer.current = null; }, 650);
  }

  function handoff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!job) return;
    if (!reason.trim()) {
      setFormError(true);
      document.getElementById('handoff-reason')?.focus();
      return;
    }
    setJobs((current) => current.map((item) => item.id === job.id
      ? { ...item, owner: nextOwner, reason: reason.trim(), handoffPending: false,
          status: item.owner === null ? 'inProgress' : item.status }
      : item));
    setNotice('Örnek atama kaydedildi. Talep kimliği ve ilk açılış zamanı korundu.');
  }

  const unassigned = jobs.filter((item) => item.owner === null).length;
  const pending = jobs.filter((item) => item.handoffPending).length;

  return (
    <main className="demo-shell shift-shell">
      <Link className="back-link" href="/">Geliştirme girişine dön</Link>
      <header className="demo-header"><span className="brand">Tellboss<span className="brand-dot">.</span></span><span className="eyebrow">Vardiya sorumlusu · örnek</span></header>
      <h1>Vardiya kuyruğu</h1>
      <p className="muted">Sentetik Otel A · Yerel ekran örneği, gerçek personel veya talep verisi içermez.</p>
      {queueState === 'ready' && (
        <>
          <section className="queue-summary" aria-label="Vardiya dikkati" aria-live="polite">
            <div><strong>{unassigned}</strong><span>Sahipsiz iş</span></div>
            <div><strong>{pending}</strong><span>Devir bekleyen iş</span></div>
          </section>
          {!job ? (
            <section className="panel">
              <h2>Açık işler</h2>
              <ul className="queue-list">
                {jobs.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="queue-row" ref={(el) => {
                      if (el) rowRefs.current.set(item.id, el); else rowRefs.current.delete(item.id);
                    }} onClick={() => selectJob(item)}>
                      <span className="row-room">Oda {item.room}</span>
                      <span className="row-category">{item.category}<small>{item.department}</small></span>
                      <span className="row-elapsed">Geçen süre: {item.elapsed}</span>
                      <StatusBadge status={item.status} />
                      <span className="row-owner">{item.owner ?? 'Sahipsiz · atama bekliyor'}</span>
                      {item.handoffPending && <span className="attention">Devir bekliyor</span>}
                      <span className="row-link">İş detayını aç →</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="panel detail-panel">
              <Action secondary onClick={backToQueue}>← Kuyruğa dön</Action>
              <h2 ref={detailTitle} tabIndex={-1}>Oda {job.room} · {job.category}</h2>
              <StatusBadge status={job.status} />
              <dl className="detail-grid">
                <div><dt>Talep kimliği</dt><dd>{job.id}</dd></div>
                <div><dt>İlk açılış (otel saati)</dt><dd>{job.openedAt}</dd></div>
                <div><dt>Departman</dt><dd>{job.department}</dd></div>
                <div><dt>Geçen süre</dt><dd>{job.elapsed}</dd></div>
                <div><dt>Mevcut sorumlu</dt><dd>{job.owner ?? 'Sahipsiz'}</dd></div>
                <div><dt>Devir durumu</dt><dd>{job.handoffPending ? 'Devir bekliyor' : job.owner ? 'Sorumlu kayıtlı' : 'Atama bekliyor'}</dd></div>
              </dl>
              <div className="internal-note"><h3>Son iç not · yalnız personel</h3><p>{job.internalNote}</p></div>
              {notice && <Feedback kind="success">{notice}</Feedback>}
              {(job.handoffPending || !job.owner) && (
                <form onSubmit={handoff} noValidate>
                  <h3>{job.handoffPending ? 'Vardiya devri' : 'Sahipsiz işi ata'}</h3>
                  <Field id="next-owner" label="Sonraki sorumlu">
                    <select id="next-owner" value={nextOwner} onChange={(e) => setNextOwner(e.target.value)}>
                      <option value={job.nextOwner}>{job.nextOwner}</option>
                      <option value={job.department + ' · Görevli C'}>{job.department} · Görevli C</option>
                    </select>
                  </Field>
                  <Field id="handoff-reason" label="Devir / atama gerekçesi (zorunlu)" error={formError ? 'Bir gerekçe yazın.' : undefined}>
                    <textarea id="handoff-reason" required rows={3} aria-invalid={formError || undefined}
                      aria-describedby={formError ? 'handoff-reason-error' : undefined} value={reason}
                      onChange={(e) => { setReason(e.target.value); setFormError(false); }} />
                  </Field>
                  <Action type="submit">{job.handoffPending ? 'Örnek devri kaydet' : 'Örnek atamayı kaydet'}</Action>
                </form>
              )}
              {notice && <p className="hint">Kaydedilen gerekçe: {job.reason}</p>}
            </section>
          )}
        </>
      )}
      {queueState === 'loading' && <Feedback kind="loading">Kuyruk yükleniyor…</Feedback>}
      {queueState === 'error' && <Feedback kind="error">Kuyruğa bağlanılamadı. <Action secondary onClick={() => loadQueue('ready')}>Yeniden dene</Action></Feedback>}
      {queueState === 'empty' && <Feedback kind="empty">Bekleyen iş yok. <Action secondary onClick={() => loadQueue('ready')}>Kuyruğu yenile</Action></Feedback>}
      <details className="scenario-panel">
        <summary>Örnek kuyruk durumları</summary>
        <div className="scenario-actions">
          <Action secondary disabled={queueState === 'loading'} onClick={() => loadQueue('ready')}>Kuyruğu yükle</Action>
          <Action secondary disabled={queueState === 'loading'} onClick={() => loadQueue('empty')}>Boş kuyruk örneği</Action>
          <Action secondary disabled={queueState === 'loading'} onClick={() => loadQueue('error')}>Bağlantı hatası örneği</Action>
        </div>
      </details>
    </main>
  );
}
