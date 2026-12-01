'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { ReceptionOptions } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../../demo/components';
import { openReceptionRequest } from './actions';

export default function ReceptionForm({ hotelId, options }: { hotelId: string; options: ReceptionOptions }) {
  const [roomId, setRoom] = useState(''), [categoryId, setCategory] = useState('');
  const [channel, setChannel] = useState<'PHONE' | 'IN_PERSON'>('PHONE'), [language, setLanguage] = useState<'tr' | 'en'>('tr'), [note, setNote] = useState('');
  const [pending, setPending] = useState(false), [retry, setRetry] = useState(false), [error, setError] = useState('');
  const busy = useRef(false), key = useRef<string | null>(null);
  const router = useRouter();
  const room = options.rooms.find((r) => r.id === roomId), category = options.categories.find((c) => c.id === categoryId);
  const locked = pending || retry;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || !room || !category) return;
    busy.current = true; setPending(true); setError('');
    try {
      key.current ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2,'0')).join('');
      const data = new FormData(); data.set('hotelId', hotelId); data.set('roomId', roomId); data.set('categoryId', categoryId); data.set('channel', channel);
      data.set('language', language); data.set('note', note); data.set('requestKey', key.current);
      const response = await openReceptionRequest(data).catch(() => ({ ok: false as const, status: 503, code: 'DATABASE_UNAVAILABLE' }));
      if (response.ok) { router.replace('/staff/requests/' + encodeURIComponent(response.value.requestId)); return; }
      if (response.status === 401 || response.status === 403) { router.replace(response.status === 401 ? '/staff/login' : '/staff'); return; }
      if (response.status >= 500) { setRetry(true); setError('Kayıt onayı alınamadı. Aynı gönderimi yeniden deneyin; alanlar korundu.'); }
      else { key.current = null; setRetry(false); setError('Kayıt oluşturulamadı. Oda, kategori veya yönlendirme değişmiş olabilir. Güncel seçenekleri kontrol edin.'); }
    } catch { setRetry(true); setError('Kayıt onayı alınamadı. Yeniden deneyin.'); }
    finally { busy.current = false; setPending(false); }
  }
  return <section className="panel"><form onSubmit={submit}>
    <Field id="reception-room" label="Oda"><select id="reception-room" required value={roomId} disabled={locked} onChange={(e) => setRoom(e.target.value)}><option value="">Oda seçin</option>{options.rooms.map(r => <option key={r.id} value={r.id}>{r.code}</option>)}</select></Field>
    <Field id="reception-category" label="Kategori"><select id="reception-category" required value={categoryId} disabled={locked} onChange={(e) => setCategory(e.target.value)}><option value="">Kategori seçin</option>{options.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    <Field id="reception-channel" label="Açılış kanalı"><select id="reception-channel" value={channel} disabled={locked} onChange={(e) => setChannel(e.target.value as typeof channel)}><option value="PHONE">Telefon</option><option value="IN_PERSON">Yüz yüze</option></select></Field>
    <Field id="reception-language" label="Misafir dili"><select id="reception-language" value={language} disabled={locked} onChange={(e) => setLanguage(e.target.value as typeof language)}><option value="tr">Türkçe</option><option value="en">English</option></select></Field>
    <Field id="reception-note" label="Açıklama (isteğe bağlı)"><textarea id="reception-note" maxLength={500} rows={4} value={note} disabled={locked} onChange={(e) => setNote(e.target.value)} /></Field>
    <p aria-live="polite">Kaydedilecek: <strong>Oda {room?.code ?? '—'} · {category?.name ?? '—'} · {channel === 'PHONE' ? 'Telefon' : 'Yüz yüze'}</strong></p>
    {error && <Feedback kind="error">{error}</Feedback>}
    <Action type="submit" disabled={pending || !room || !category}>{pending ? 'Kaydediliyor…' : retry ? 'Aynı gönderimi yeniden dene' : 'Talebi kaydet'}</Action>
  </form></section>;
}
