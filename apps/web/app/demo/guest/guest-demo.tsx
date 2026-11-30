'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Action, Feedback, Field, StatusBadge, type Language, type Status } from '../components';

const copy = {
  tr: {
    back: 'Geliştirme girişine dön', demo: 'Sentetik QR örneği · gerçek kayıt oluşturmaz',
    hotel: 'Sentetik Otel A', room: 'Oda 204', language: 'Dil',
    title: 'Size nasıl yardımcı olabiliriz?', intro: 'Bir isteğiniz veya bildirmek istediğiniz bir sorun varsa bize iletin.',
    category: 'Talep türü (zorunlu)', choose: 'Kategori seçin', towel: 'Havlu isteği',
    ac: 'Klima arızası', other: 'Diğer', note: 'Açıklama (isteğe bağlı)',
    noteHint: 'İsteğinizi kısaca anlatabilirsiniz.', send: 'Talebi gönder', sending: 'Gönderiliyor…',
    required: 'Lütfen bir kategori seçin.', failed: 'Bağlantı kesildi. Açıklamanız korundu.',
    retry: 'Yeniden dene', track: 'Talebinizi takip edin', accepted: 'Örnek talebiniz alındı.',
    current: 'Güncel durum', update: 'Son güncelleme', received: 'İsteğiniz alındı, sıraya eklendi.',
    progressed: 'İsteğiniz işleme alındı.', delivered: 'İsteğiniz tamamlandı.',
    trackingHint: 'Bu takip örneği yalnız oluşturduğunuz talebi gösterir. Gerçek takip bağlantısı R1’de sunulacak.',
    another: 'Yeni örnek talep aç', scenario: 'Örnek senaryolar', simulate: 'İlk gönderimde bağlantı hatası simüle et',
    advance: 'Örnek durumu ilerlet', invalid: 'Geçersiz QR örneği', expired: 'Süresi dolmuş takip örneği',
    invalidText: 'Bu oda kartı geçerli değil.', expiredText: 'Takip bağlantısı artık geçerli değil.',
    reception: 'Yardım için otelin resepsiyonuna başvurun.', returnForm: 'Örnek forma dön',
  },
  en: {
    back: 'Back to development home', demo: 'Synthetic QR example · no real record is created',
    hotel: 'Synthetic Hotel A', room: 'Room 204', language: 'Language',
    title: 'How can we help?', intro: 'Let us know if you need something or want to report an issue.',
    category: 'Request type (required)', choose: 'Select a category', towel: 'Towel request',
    ac: 'Air conditioning issue', other: 'Other', note: 'Description (optional)',
    noteHint: 'You can briefly describe your request.', send: 'Send request', sending: 'Sending…',
    required: 'Please select a category.', failed: 'Connection lost. Your description has been kept.',
    retry: 'Try again', track: 'Track your request', accepted: 'Your sample request has been received.',
    current: 'Current status', update: 'Latest update', received: 'Your request was received and added to the queue.',
    progressed: 'Your request is in progress.', delivered: 'Your request has been completed.',
    trackingHint: 'This example only shows the request you created. A real tracking link will be provided in R1.',
    another: 'Create another sample request', scenario: 'Sample scenarios', simulate: 'Simulate a connection error on the first submission',
    advance: 'Advance sample status', invalid: 'Invalid QR example', expired: 'Expired tracking example',
    invalidText: 'This room card is not valid.', expiredText: 'This tracking link is no longer valid.',
    reception: 'Contact the hotel reception for assistance.', returnForm: 'Return to sample form',
  },
} as const;

type Category = 'towel' | 'ac' | 'other';
type View = 'form' | 'tracking' | 'invalid' | 'expired';
type Submission = 'idle' | 'sending' | 'error';

export default function GuestDemo() {
  const [language, setLanguage] = useState<Language>('tr');
  const [view, setView] = useState<View>('form');
  const [category, setCategory] = useState<Category | ''>('');
  const [note, setNote] = useState('');
  const [categoryError, setCategoryError] = useState(false);
  const [submission, setSubmission] = useState<Submission>('idle');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [status, setStatus] = useState<Status>('open');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const previousView = useRef<View>(view);
  const inFlight = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = copy[language];

  useEffect(() => {
    if (previousView.current !== view) {
      titleRef.current?.focus();
      previousView.current = view;
    }
  }, [view]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!category) {
      setCategoryError(true);
      document.getElementById('guest-category')?.focus();
      return;
    }
    inFlight.current = true;
    setSubmission('sending');
    timer.current = setTimeout(() => {
      inFlight.current = false;
      timer.current = null;
      if (simulateFailure) {
        setSimulateFailure(false);
        setSubmission('error');
      } else {
        setSubmission('idle');
        setStatus('open');
        setUpdatedAt(new Date());
        setView('tracking');
      }
    }, 750);
  }

  function newRequest() {
    setCategory('');
    setNote('');
    setCategoryError(false);
    setSubmission('idle');
    setUpdatedAt(null);
    setView('form');
  }

  const update = status === 'resolved' ? t.delivered : status === 'inProgress' ? t.progressed : t.received;

  return (
    <main className="demo-shell guest-shell" lang={language}>
      <Link className="back-link" href="/">{t.back}</Link>
      <header className="demo-header">
        <span className="brand">Tellboss<span className="brand-dot">.</span></span>
        <Field id="guest-language" label={t.language}>
          <select id="guest-language" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
            <option value="tr" lang="tr">Türkçe</option>
            <option value="en" lang="en">English</option>
          </select>
        </Field>
      </header>
      <p className="eyebrow">{t.demo}</p>
      {view === 'form' && (
        <>
          <div className="context-card"><strong>{t.hotel}</strong><span>{t.room}</span></div>
          <section className="panel">
            <h1 ref={titleRef} tabIndex={-1}>{t.title}</h1>
            <p className="muted">{t.intro}</p>
            <form onSubmit={send} noValidate aria-busy={submission === 'sending'}>
              <Field id="guest-category" label={t.category} error={categoryError ? t.required : undefined}>
                <select id="guest-category" required aria-invalid={categoryError || undefined}
                  aria-describedby={categoryError ? 'guest-category-error' : undefined}
                  value={category} disabled={submission === 'sending'}
                  onChange={(e) => { setCategory(e.target.value as Category | ''); setCategoryError(false); }}>
                  <option value="">{t.choose}</option>
                  <option value="towel">{t.towel}</option><option value="ac">{t.ac}</option><option value="other">{t.other}</option>
                </select>
              </Field>
              <Field id="guest-note" label={t.note} hint={t.noteHint}>
                <textarea id="guest-note" rows={4} aria-describedby="guest-note-hint" value={note}
                  disabled={submission === 'sending'} onChange={(e) => setNote(e.target.value)} />
              </Field>
              {submission === 'error' && <Feedback kind="error">{t.failed}</Feedback>}
              {submission === 'sending' && <Feedback kind="loading">{t.sending}</Feedback>}
              <Action type="submit" disabled={submission === 'sending'}>
                {submission === 'sending' ? t.sending : submission === 'error' ? t.retry : t.send}
              </Action>
            </form>
          </section>
          <details className="scenario-panel">
            <summary>{t.scenario}</summary>
            <label className="check-field">
              <input type="checkbox" checked={simulateFailure} disabled={submission === 'sending'}
                onChange={(e) => setSimulateFailure(e.target.checked)} />{t.simulate}
            </label>
            <Action secondary disabled={submission === 'sending'} onClick={() => setView('invalid')}>{t.invalid}</Action>
          </details>
        </>
      )}
      {view === 'tracking' && (
        <section className="panel">
          <h1 ref={titleRef} tabIndex={-1}>{t.track}</h1>
          <Feedback kind="success">{t.accepted}</Feedback>
          <div className="tracking-state" aria-live="polite">
            <p className="eyebrow">{t.current}</p>
            <StatusBadge status={status} language={language} />
            <h2>{t.update}</h2>
            <p>{update}</p>
            {updatedAt && <time className="hint" dateTime={updatedAt.toISOString()}>
              {new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-GB', {
                dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul',
              }).format(updatedAt)} (UTC+3)
            </time>}
          </div>
          <p className="muted">{t.trackingHint}</p>
          <Action onClick={newRequest}>{t.another}</Action>
          <details className="scenario-panel">
            <summary>{t.scenario}</summary>
            <Action secondary disabled={status === 'resolved'}
              onClick={() => { setStatus((s) => s === 'open' ? 'inProgress' : 'resolved'); setUpdatedAt(new Date()); }}>{t.advance}</Action>
            <Action secondary onClick={() => setView('expired')}>{t.expired}</Action>
          </details>
        </section>
      )}
      {(view === 'invalid' || view === 'expired') && (
        <section className="panel">
          <h1 ref={titleRef} tabIndex={-1}>{view === 'invalid' ? t.invalid : t.expired}</h1>
          <Feedback kind="error">{view === 'invalid' ? t.invalidText : t.expiredText}</Feedback>
          <p>{t.reception}</p>
          <Action onClick={newRequest}>{t.returnForm}</Action>
        </section>
      )}
    </main>
  );
}
