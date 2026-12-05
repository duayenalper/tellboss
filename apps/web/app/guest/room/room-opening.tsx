'use client';
import { useGuestLanguage } from '../use-guest-language';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { GuestRequestInput, GuestRequestLanguage, GuestRequestReceipt } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { getGuestRoomContext, submitGuestRequest, type GuestRoomResult, type GuestRequestError } from './actions';

const copy = {
  tr: {
    language: 'Dil', title: 'Size nasıl yardımcı olabiliriz?', loading: 'Oda kartı doğrulanıyor…',
    room: 'Oda', ready: 'Oda bağlamınız doğrulandı.',
    invalid: 'Bu oda kartı artık geçerli değil veya tanınmıyor.',
    error: 'Oda kartı şu anda doğrulanamadı.', reception: 'Yardım için otelinizin resepsiyonuna başvurun.',
    retry: 'Yeniden dene', empty: 'Şu anda talep kabul edebilen hizmet kategorisi bulunmuyor.',
    category: 'Talep veya şikayet türü', choose: 'Kategori seçin', required: 'Lütfen bir kategori seçin.',
    note: 'Açıklama (isteğe bağlı)', noteHint: 'En fazla 500 karakter. Kişisel veya hassas bilgi paylaşmayın.',
    send: 'Talebi gönder', sending: 'Gönderiliyor…',
    saved: 'Talebiniz kaydedildi.', savedHint: 'Talebiniz otelin ilgili kuyruğuna alındı.',
    track: 'Talebimi takip et', keepTrack: 'Takip bağlantınızı saklayın; bağlantıyı bilen herkes bu talebin açık durumunu görebilir.', trackingUnavailable: 'Takip bağlantısı artık kullanılamıyor.',
    another: 'Yeni bir talep aç', uncertain: 'Kayıt onayı alınamadı. Kategori ve açıklama korundu. Aynı gönderimi yeniden deneyin.',
    refresh: 'Kategorileri yenile',
    errors: {
      INVALID_INPUT: 'Kategori ve açıklama alanlarını kontrol edin.',
      CATEGORY_UNAVAILABLE: 'Seçilen kategori artık kullanılamıyor. Kategorileri yenileyin.',
      TARGET_UNAVAILABLE: 'Bu talep için geçerli bir hedef bulunamadı. Talep kaydedilmedi.',
      REQUEST_KEY_CONFLICT: 'Bu gönderim anahtarı başka içerikle kullanılmış. Mevcut kayıt değiştirilmedi.',
      QR_INVALID: 'Oda kartı geçerli değil.', QR_UNAVAILABLE: 'Oda kartı artık geçerli değil.',
    },
  },
  en: {
    language: 'Language', title: 'How can we help?', loading: 'Verifying room card…',
    room: 'Room', ready: 'Your room context has been verified.',
    invalid: 'This room card is no longer valid or is not recognized.',
    error: 'The room card could not be verified right now.', reception: 'Contact your hotel reception for assistance.',
    retry: 'Try again', empty: 'No service categories are currently accepting requests.',
    category: 'Request type (required)', choose: 'Select a category', required: 'Please select a category.',
    note: 'Description (optional)', noteHint: 'Up to 500 characters. Do not share personal or sensitive information.',
    send: 'Send request', sending: 'Sending…',
    saved: 'Your request has been recorded.', savedHint: 'Your request has been added to the appropriate hotel queue.',
    track: 'Track my request', keepTrack: 'Keep your tracking link; anyone with the link can see this request’s public status.', trackingUnavailable: 'The tracking link is no longer available.',
    another: 'Create another request', uncertain: 'Confirmation was not received. Your category and description have been kept. Retry the same submission.',
    refresh: 'Refresh categories',
    errors: {
      INVALID_INPUT: 'Check the category and description fields.',
      CATEGORY_UNAVAILABLE: 'This category is no longer available. Refresh the categories.',
      TARGET_UNAVAILABLE: 'No valid destination is available for this request. It was not recorded.',
      REQUEST_KEY_CONFLICT: 'This submission key has already been used for different content. The existing record was not changed.',
      QR_INVALID: 'The room card is not valid.', QR_UNAVAILABLE: 'The room card is no longer valid.',
    },
  },
} as const;

type Phase = 'idle' | 'sending' | 'retry' | 'success';

// getRandomValues works on local HTTP/LAN development origins too; never
// replace it with Math.random or a timestamp.
function newRequestKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default function RoomOpening() {
  const [tracking, setTracking] = useState<GuestRequestReceipt['tracking']>(null);
  const [language, setLanguage, applyHotelLanguage] = useGuestLanguage();
  const [result, setResult] = useState<GuestRoomResult | null>(null);
  const [reload, setReload] = useState(0);
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [categoryError, setCategoryError] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<GuestRequestError | null>(null);
  const [generationError, setGenerationError] = useState(false);
  const activeKey = useRef('');
  const phaseRef = useRef<Phase>('idle');
  const intentRef = useRef<GuestRequestInput | null>(null);
  const inFlight = useRef<GuestRequestInput | null>(null);
  const t = copy[language];

  function changePhase(value: Phase) {
    phaseRef.current = value;
    setPhase(value);
  }

  useEffect(() => {
    let alive = true;
    let generation = 0;
    async function load() {
      const current = ++generation;
      const key = window.location.hash.slice(1);
      if (key !== activeKey.current) {
        activeKey.current = key;
        intentRef.current = null;
        inFlight.current = null;
        setCategoryId('');
        setNote('');
        setTracking(null);
        setCategoryError(false);
        setError(null);
        setGenerationError(false);
        changePhase('idle');
      }
      setResult(null);
      const form = new FormData();
      form.set('key', key);
      const response = await getGuestRoomContext(form).catch(() => ({ kind: 'ERROR' } as const));
      if (!alive || current !== generation) return;
      setResult(response);
      if (response.kind === 'OPEN') {
        applyHotelLanguage(response.context.guestLanguage);
        setCategoryId((previous) => response.context.categories.some((category) => category.id === previous) ? previous : '');
      }
    }
    void load();
    window.addEventListener('hashchange', load);
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible' && phaseRef.current === 'idle') void load();
    };
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => {
      alive = false;
      window.removeEventListener('hashchange', load);
      document.removeEventListener('visibilitychange', refreshOnReturn);
    };
  }, [reload]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || phaseRef.current === 'success' || result?.kind !== 'OPEN') return;
    let intent = intentRef.current;
    if (!intent) {
      if (!categoryId) {
        setCategoryError(true);
        document.getElementById('room-category')?.focus();
        return;
      }
      try {
        intent = { key: activeKey.current, requestKey: newRequestKey(), categoryId, language, note };
      } catch {
        setGenerationError(true);
        return;
      }
      intentRef.current = intent;
    }
    inFlight.current = intent; // synchronous double-tap guard
    changePhase('sending');
    setError(null);
    setGenerationError(false);
    const form = new FormData();
    form.set('key', intent.key);
    form.set('requestKey', intent.requestKey);
    form.set('categoryId', intent.categoryId);
    form.set('language', intent.language);
    form.set('note', intent.note ?? '');
    const response = await submitGuestRequest(form).catch(() => ({ kind: 'ERROR' } as const));
    // If the visitor scanned a different card during the request, never mix states.
    if (inFlight.current !== intent || activeKey.current !== intent.key) return;
    inFlight.current = null;
    if (response.kind === 'ACCEPTED') {
      intentRef.current = null;
      setTracking(response.receipt.tracking);
      setNote('');
      changePhase('success');
      return;
    }
    if (response.kind === 'ERROR') {
      // Do not allow editing payload or replacing the key when commit outcome is unknown.
      changePhase('retry');
      return;
    }
    intentRef.current = null;
    changePhase('idle');
    setError(response.code);
    if (response.code === 'QR_INVALID' || response.code === 'QR_UNAVAILABLE') {
      setResult({ kind: response.code === 'QR_INVALID' ? 'INVALID' : 'UNAVAILABLE' });
    }
  }

  function another() {
    setTracking(null);
    intentRef.current = null;
    setNote('');
    setError(null);
    setCategoryError(false);
    changePhase('idle');
    setReload((value) => value + 1);
  }

  const locked = phase === 'sending' || phase === 'retry';
  const opened = result?.kind === 'OPEN' ? result.context : null;
  return <main className="demo-shell guest-shell" lang={language}>
    <header className="demo-header">
      <span className="brand">Tellboss<span className="brand-dot">.</span></span>
      <Field id="room-language" label={t.language}>
        <select id="room-language" value={language} disabled={locked} onChange={(e) => setLanguage(e.target.value as GuestRequestLanguage)}>
          <option value="tr" lang="tr">Türkçe</option><option value="en" lang="en">English</option>
        </select>
      </Field>
    </header>
    <section className="panel" aria-busy={result === null || phase === 'sending'}>
      <h1>{t.title}</h1>
      {result === null ? <Feedback kind="loading">{t.loading}</Feedback> :
        opened ? <>
          <div className="context-card"><strong>{opened.hotelName}</strong><span>{t.room} {opened.roomCode}</span></div>
          {opened.receptionInstruction && <p>{opened.receptionInstruction}</p>}
          {phase === 'success' ? <>
            <Feedback kind="success"><strong>{t.saved}</strong><p>{t.savedHint}</p></Feedback>
            {tracking ? <><p>{t.keepTrack}</p><a className="action" href={'/guest/track?lang=' + language + '#' + tracking.key} target="_blank" rel="noopener noreferrer">{t.track}</a></>
              : <p>{t.trackingUnavailable} {t.reception}</p>}
            <Action secondary onClick={another}>{t.another}</Action>
          </> : opened.categories.length === 0 ? <>
            <Feedback kind="empty">{t.empty}</Feedback>
            <p>{t.reception}</p>
            <Action secondary onClick={() => setReload((value) => value + 1)}>{t.refresh}</Action>
          </> : <>
            <p className="muted">{t.ready}</p>
            <form onSubmit={send} noValidate>
              <Field id="room-category" label={t.category} error={categoryError ? t.required : undefined}>
                <select id="room-category" required value={categoryId} disabled={locked}
                  aria-invalid={categoryError || undefined} aria-describedby={categoryError ? 'room-category-error' : undefined}
                  onChange={(e) => { setCategoryId(e.target.value); setCategoryError(false); }}>
                  <option value="">{t.choose}</option>
                  {opened.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </Field>
              <Field id="room-note" label={t.note} hint={t.noteHint}>
                <textarea id="room-note" rows={4} maxLength={500} value={note} disabled={locked}
                  aria-describedby="room-note-hint" onChange={(e) => setNote(e.target.value)} />
              </Field>
              {error && <Feedback kind="error">{t.errors[error]}
                {(error === 'TARGET_UNAVAILABLE' || error === 'CATEGORY_UNAVAILABLE') && <p>{t.reception}</p>}
              </Feedback>}
              {generationError && <Feedback kind="error">{t.error}</Feedback>}
              {phase === 'sending' && <Feedback kind="loading">{t.sending}</Feedback>}
              {phase === 'retry' && <Feedback kind="error">{t.uncertain}</Feedback>}
              <Action type="submit" disabled={phase === 'sending'}>{phase === 'sending' ? t.sending : phase === 'retry' ? t.retry : t.send}</Action>
              {!locked && error === 'CATEGORY_UNAVAILABLE' && <Action secondary onClick={() => { setError(null); setReload((value) => value + 1); }}>{t.refresh}</Action>}
            </form>
          </>}
        </> : <>
          <Feedback kind="error">{result.kind === 'ERROR' ? t.error : t.invalid}</Feedback>
          <p>{t.reception}</p>
          {result.kind === 'ERROR' && <Action onClick={() => setReload((value) => value + 1)}>{t.retry}</Action>}
        </>}
    </section>
  </main>;
}
