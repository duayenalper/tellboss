'use client';

import { useActionState, useState } from 'react';
import type { OperationSnapshot, RoomQrSnapshot } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../../../../demo/components';
import { savePresentationAction } from '../../../../actions';

export function RoomPresentation({ hotelId, card, operations }: { hotelId: string; card: Pick<RoomQrSnapshot, 'roomId' | 'hotelName' | 'roomCode' | 'roomActive' | 'guestLanguage' | 'receptionInstruction'>; operations: OperationSnapshot | null }) {
  const [state, action, pending] = useActionState(savePresentationAction, {});
  const [language, setLanguage] = useState(card.guestLanguage);
  const [instruction, setInstruction] = useState(card.receptionInstruction ?? '');
  const [categoryId, setCategoryId] = useState('');
  const category = operations?.categories.find(c => c.id === categoryId && c.active);
  const count = (id: string | null | undefined) => operations?.setupQueues.find(q => q.departmentId === id)?.activeRecipients ?? 0;
  const fallback = operations?.receptionFallback;
  return <section className="panel qr-management">
    <h2>Misafir görünümü ve yönlendirme önizlemesi</h2>
    <p>Otel dili ve yönergesi tüm odalarda geçerlidir. Kaydetmek mevcut QR anahtarını değiştirmez.</p>
    <form action={action}>
      <input type="hidden" name="hotelId" value={hotelId}/><input type="hidden" name="roomId" value={card.roomId}/>
      <input type="hidden" name="expectedGuestLanguage" value={card.guestLanguage}/>
      <input type="hidden" name="expectedReceptionInstruction" value={card.receptionInstruction ?? ''}/>
      <Field id="guest-language" label="Varsayılan misafir dili"><select id="guest-language" name="guestLanguage" value={language} onChange={e => setLanguage(e.target.value === 'en' ? 'en' : 'tr')}><option value="tr">Türkçe</option><option value="en">English</option></select></Field>
      <Field id="reception-instruction" label="Resepsiyon iletişim yönergesi (misafire açık)"><textarea id="reception-instruction" name="receptionInstruction" maxLength={300} value={instruction} onChange={e => setInstruction(e.target.value)}/></Field>
      <Action type="submit" disabled={pending}>{pending ? 'Kaydediliyor…' : 'Misafir ayarlarını kaydet'}</Action>
      {state.message && <Feedback kind="error">{state.message}</Feedback>}
      {state.saved && <Feedback kind="success">Misafir ayarları kaydedildi.</Feedback>}
    </form>
    <div className="context-card" lang={language}><strong>{card.hotelName}</strong><span>{language === 'en' ? 'Room' : 'Oda'} {card.roomCode}</span><p>{instruction.trim() || (language === 'en' ? 'Contact your hotel reception for assistance.' : 'Yardım için otelinizin resepsiyonuna başvurun.')}</p></div>
    {!operations ? <Feedback kind="error">Yönlendirme bilgisi yüklenemedi.</Feedback> : <>
      <Field id="preview-category" label="Örnek kategori"><select id="preview-category" value={categoryId} onChange={e => setCategoryId(e.target.value)}><option value="">Kategori seçin</option>{operations.categories.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      {category && <div aria-live="polite">
        <p>Birincil: {operations.departments.find(d => d.id === category.primaryDepartmentId)?.name ?? 'Tanımsız'} · {count(category.primaryDepartmentId)} uygun aktif görevli</p>
        <p>Resepsiyon yedeği: {fallback?.name ?? 'Tanımsız'} · {count(fallback?.id)} uygun aktif görevli</p>
        <p>Etkin hedef: {category.effectiveTarget.departmentName ?? 'Yönlendirilemez'} · {count(category.effectiveTarget.departmentId)} uygun aktif görevli{category.effectiveTarget.kind === 'FALLBACK' ? ' (yedek)' : ''}</p>
        {(!card.roomActive || !category.effectiveTarget.departmentId) && <Feedback kind="error">Yeni talep alınamaz. Oda ve ekip ayarlarını kontrol edin.</Feedback>}
      </div>}
      {!operations.categories.some(c => c.active) && <Feedback kind="empty">Aktif kategori yok.</Feedback>}
    </>}
    <p className="muted">Bu önizleme talep veya bildirim oluşturmaz; görevli sayısı çevrimiçi kişi sayısı değildir.</p>
  </section>;
}
