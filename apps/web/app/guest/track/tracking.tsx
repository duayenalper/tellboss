'use client';

import { useEffect, useState } from 'react';
import { Action, Feedback, Field, StatusBadge, type Language } from '../../demo/components';
import { getGuestTracking, type TrackingResult } from './actions';

const copy = {
  tr: { title: 'Talebimi takip et', language: 'Dil', loading: 'Talep yükleniyor…', unavailable: 'Bu takip bağlantısı geçerli değil veya artık kullanılamıyor.', reception: 'Yardım için otelinizin resepsiyonuna başvurun.', error: 'Talep şu anda yüklenemedi.', retry: 'Yeniden dene', refresh: 'Güncelle', category: 'Kategori', status: 'Durum', updated: 'Son güncelleme', message: 'Otelin açıklaması' },
  en: { title: 'Track my request', language: 'Language', loading: 'Loading request…', unavailable: 'This tracking link is invalid or no longer available.', reception: 'Contact your hotel reception for assistance.', error: 'The request could not be loaded right now.', retry: 'Try again', refresh: 'Refresh', category: 'Category', status: 'Status', updated: 'Last updated', message: 'Message from the hotel' },
};

export default function Tracking() {
  const [language, setLanguage] = useState<Language>('tr');
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [reload, setReload] = useState(0);
  const t = copy[language];
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('lang') === 'en') setLanguage('en');
  }, []);
  useEffect(() => {
    let active = true;
    let generation = 0;
    async function load() {
      const current = ++generation;
      setResult(null);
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
            <dt>{t.status}</dt><dd><StatusBadge status={result.view.status === 'OPEN' ? 'open' : result.view.status === 'IN_PROGRESS' ? 'inProgress' : 'resolved'} language={language} /></dd>
            <dt>{t.updated}</dt><dd><time dateTime={result.view.updatedAt}>{new Date(result.view.updatedAt).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-GB')}</time></dd>
            {result.view.guestMessage && <><dt>{t.message}</dt><dd>{result.view.guestMessage}</dd></>}
          </dl>
          <Action secondary onClick={() => setReload((v) => v + 1)}>{t.refresh}</Action>
        </> : result.kind === 'UNAVAILABLE' ? <>
          <Feedback kind="error">{t.unavailable}</Feedback><p>{t.reception}</p>
        </> : <>
          <Feedback kind="error">{t.error}</Feedback><Action onClick={() => setReload((v) => v + 1)}>{t.retry}</Action>
        </>}
    </section>
  </main>;
}
