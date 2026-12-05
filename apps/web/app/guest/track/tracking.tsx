'use client';
import { useGuestLanguage } from '../use-guest-language';

import { useEffect, useRef, useState } from 'react';
import { Action, Feedback, Field, StatusBadge, type Language } from '../../demo/components';
import { getGuestTracking, actGuestTracking, type TrackingResult } from './actions';

const copy = {
  tr: { title: 'Talebimi takip et', language: 'Dil', loading: 'Talep yükleniyor…', unavailable: 'Bu takip bağlantısı geçerli değil veya artık kullanılamıyor.', reception: 'Yardım için otelinizin resepsiyonuna başvurun.', error: 'Talep şu anda yüklenemedi.', retry: 'Yeniden dene', refresh: 'Güncelle', category: 'Kategori', status: 'Durum', updated: 'Son güncelleme', message: 'Otelin açıklaması', approve: 'Çözümü onayla', dispute: 'Sorun sürüyor', newRequest: 'Bağlantılı yeni talep aç', reason: 'Sorun açıklaması', deadline: 'İtiraz son tarihi', pending: 'Kaydediliyor…', changed: 'Talep güncellendi.', stale: 'Talep başka bir işlemle güncellendi. Güncel durum gösteriliyor.', newLink: 'Yeni talebi takip et', closed: 'İtiraz süresi doldu. İsterseniz yeni bağlı talep açabilirsiniz.', actionError: 'İşlem onayı alınamadı. Yeniden deneyin veya resepsiyona başvurun.' },
  en: { title: 'Track my request', language: 'Language', loading: 'Loading request…', unavailable: 'This tracking link is invalid or no longer available.', reception: 'Contact your hotel reception for assistance.', error: 'The request could not be loaded right now.', retry: 'Try again', refresh: 'Refresh', category: 'Category', status: 'Status', updated: 'Last updated', message: 'Message from the hotel', approve: 'Confirm resolution', dispute: 'Problem persists', newRequest: 'Create a linked request', reason: 'Describe the problem', deadline: 'Dispute deadline', pending: 'Saving…', changed: 'Request updated.', stale: 'The request changed. The current status is shown.', newLink: 'Track the new request', closed: 'The dispute window has ended. You can create a linked request.', actionError: 'Confirmation was not received. Retry or contact reception.' },
};

export default function Tracking() {
  const [language, setLanguage] = useGuestLanguage();
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [reload, setReload] = useState(0);
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; code: 'stale' | 'changed' | 'actionError' } | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const busy = useRef(false);
  const t = copy[language];

  async function act(action: 'approve' | 'dispute' | 'newRequest') {
    if (busy.current || result?.kind !== 'OPEN' || (action !== 'approve' && !reason.trim())) return;
    busy.current = true; setPending(true); setFeedback(null);
    const key = window.location.hash.slice(1);
    const form = new FormData(); form.set('key', key); form.set('action', action);
    form.set('expectedVersion', String(result.view.decisionVersion)); form.set('reason', reason);
    const response = await actGuestTracking(form).catch(() => ({ kind: 'ERROR' } as const));
    busy.current = false; setPending(false);
    if (window.location.hash.slice(1) !== key) return;
    if (response.kind === 'UNAVAILABLE') { setResult({ kind: 'UNAVAILABLE' }); setNewKey(null); }
    else if (response.kind === 'RESULT') {
      setResult({ kind: 'OPEN', view: response.result.view });
      setNewKey(response.result.newTracking?.key ?? null);
      setFeedback(response.result.outcome === 'STALE' ? { kind: 'error', code: 'stale' } : { kind: 'success', code: 'changed' });
      if (response.result.outcome !== 'STALE') setReason('');
    } else setFeedback({ kind: 'error', code: 'actionError' });
  }
  useEffect(() => {
    let active = true;
    let generation = 0;
    async function load() {
      const current = ++generation;
      setResult(null); setNewKey(null); setFeedback(null); setReason('');
      const form = new FormData();
      form.set('key', window.location.hash.slice(1));
      const response = await getGuestTracking(form).catch(() => ({ kind: 'ERROR' } as const));
      if (active && current === generation) setResult(response);
    }
    void load();
    window.addEventListener('hashchange', load);
    return () => { active = false; window.removeEventListener('hashchange', load); };
  }, [reload]);
  return <main className="demo-shell guest-shell" lang={language}>
    <header className="demo-header">
      <span className="brand">Tellboss<span className="brand-dot">.</span></span>
      <Field id="track-language" label={t.language}>
        <select id="track-language" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          <option value="tr">Türkçe</option><option value="en">English</option>
        </select>
      </Field>
    </header>
    <section className="panel" aria-busy={!result}>
      <h1>{t.title}</h1>
      {!result ? <Feedback kind="loading">{t.loading}</Feedback> :
        result.kind === 'OPEN' ? <>
          <dl>
            <dt>{t.category}</dt><dd>{result.view.category}</dd>
            <dt>{t.status}</dt><dd><StatusBadge status={result.view.status === 'OPEN' ? 'open' : result.view.status === 'IN_PROGRESS' ? 'inProgress' : result.view.status === 'WAITING' ? 'waiting' : result.view.status === 'CLOSED' ? 'closed' : 'resolved'} language={language} /></dd>
            <dt>{t.updated}</dt><dd><time dateTime={result.view.updatedAt}>{new Date(result.view.updatedAt).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-GB', { timeZone: result.view.timeZone, timeZoneName: 'short' })}</time></dd>
            {result.view.guestMessage && <><dt>{t.message}</dt><dd>{result.view.guestMessage}</dd></>}
          </dl>
          {result.view.status === 'RESOLVED' && <p>{language === 'tr' ? (result.view.autoCloseEnabled ? 'Süre sonunda otomatik kapanır.' : 'Otomatik kapanış kapalı.') : (result.view.autoCloseEnabled ? 'Closes automatically at the deadline.' : 'Automatic closure is off.')}</p>}
          {result.view.objectionDeadline && <p>{t.deadline}: <time dateTime={result.view.objectionDeadline}>{new Date(result.view.objectionDeadline).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-GB', { timeZone: result.view.timeZone, timeZoneName: 'short' })}</time></p>}
          {result.view.actions.includes('newRequest') && !newKey && <p>{t.closed}</p>}
          {result.view.actions.some((a) => a !== 'approve') && !newKey && <Field id="tracking-reason" label={t.reason}>
            <textarea id="tracking-reason" maxLength={500} value={reason} disabled={pending} onChange={(e) => setReason(e.target.value)} />
          </Field>}
          {feedback && <Feedback kind={feedback.kind}>{t[feedback.code]}</Feedback>}
          {newKey ? <a className="action" href={'/guest/track?lang=' + language + '#' + newKey}>{t.newLink}</a> :
            result.view.actions.map((action) => <Action key={action} disabled={pending || (action !== 'approve' && !reason.trim())} onClick={() => void act(action)}>{pending ? t.pending : t[action]}</Action>)}
          <Action secondary disabled={pending} onClick={() => setReload((v) => v + 1)}>{t.refresh}</Action>
        </> : result.kind === 'UNAVAILABLE' ? <>
          <Feedback kind="error">{t.unavailable}</Feedback><p>{t.reception}</p>
        </> : <>
          <Feedback kind="error">{t.error}</Feedback><Action onClick={() => setReload((v) => v + 1)}>{t.retry}</Action>
        </>}
    </section>
  </main>;
}
