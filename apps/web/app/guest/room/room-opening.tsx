'use client';

import { useEffect, useState } from 'react';
import { Action, Feedback, Field } from '../../demo/components';
import { getGuestRoomContext, type GuestRoomResult } from './actions';

const copy = {
  tr: {
    language: 'Dil', title: 'Oda talep sayfası', loading: 'Oda kartı doğrulanıyor…',
    room: 'Oda', ready: 'Oda bağlamınız doğrulandı.', next: 'Talep açılışı bu bağlamdan devam edecek.',
    invalid: 'Bu oda kartı artık geçerli değil veya tanınmıyor.',
    error: 'Oda kartı şu anda doğrulanamadı.', reception: 'Yardım için otelinizin resepsiyonuna başvurun.',
    retry: 'Yeniden dene',
  },
  en: {
    language: 'Language', title: 'Room request page', loading: 'Verifying room card…',
    room: 'Room', ready: 'Your room context has been verified.', next: 'The request flow will continue from this context.',
    invalid: 'This room card is no longer valid or is not recognized.',
    error: 'The room card could not be verified right now.', reception: 'Contact your hotel reception for assistance.',
    retry: 'Try again',
  },
} as const;

export default function RoomOpening() {
  const [language, setLanguage] = useState<'tr' | 'en'>('tr');
  const [result, setResult] = useState<GuestRoomResult | null>(null);
  const [retry, setRetry] = useState(0);
  const t = copy[language];

  useEffect(() => {
    let alive = true;
    let generation = 0;
    async function load() {
      const current = ++generation;
      setResult(null);
      // The printed key is a fragment, never part of web-server request URLs.
      // Keep it available for a page refresh and the later request creation step.
      const key = window.location.hash.slice(1);
      const form = new FormData();
      form.set('key', key);
      const response = await getGuestRoomContext(form).catch(() => ({ kind: 'ERROR' } as const));
      if (alive && current === generation) setResult(response);
    }
    void load();
    window.addEventListener('hashchange', load);
    const refreshOnReturn = () => { if (document.visibilityState === 'visible') void load(); };
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => {
      alive = false;
      window.removeEventListener('hashchange', load);
      document.removeEventListener('visibilitychange', refreshOnReturn);
    };
  }, [retry]);

  return <main className="demo-shell guest-shell" lang={language}>
    <header className="demo-header">
      <span className="brand">Tellboss<span className="brand-dot">.</span></span>
      <Field id="room-language" label={t.language}>
        <select id="room-language" value={language} onChange={(e) => setLanguage(e.target.value as 'tr' | 'en')}>
          <option value="tr" lang="tr">Türkçe</option><option value="en" lang="en">English</option>
        </select>
      </Field>
    </header>
    <section className="panel" aria-busy={result === null}>
      <h1>{t.title}</h1>
      {result === null ? <Feedback kind="loading">{t.loading}</Feedback> :
        result.kind === 'OPEN' ? <>
          <div className="context-card"><strong>{result.context.hotelName}</strong><span>{t.room} {result.context.roomCode}</span></div>
          <Feedback kind="success">{t.ready}</Feedback>
          <p>{t.next}</p>
        </> : <>
          <Feedback kind="error">{result.kind === 'ERROR' ? t.error : t.invalid}</Feedback>
          <p>{t.reception}</p>
          {result.kind === 'ERROR' && <Action onClick={() => setRetry((v) => v + 1)}>{t.retry}</Action>}
        </>}
    </section>
  </main>;
}
