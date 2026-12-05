'use client';

import { useState, type FormEvent } from 'react';
import type { HotelTimingSettings, TimingPriority } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { saveTimingPolicy } from './timing-policy-action';
import ShiftPolicy, { effectiveDate } from './shift-policy';

type Category = HotelTimingSettings['categories'][number];
const labels = { NORMAL: 'Normal', HIGH: 'Yüksek' };

function CategoryPolicy({ category, hotelId, zone, changed }: { category: Category; hotelId: string; zone: string; changed: (settings: HotelTimingSettings) => void }) {
  const [priority, setPriority] = useState<TimingPriority>(category.priority);
  const rule = category.rules.find((r) => r.priority === priority);
  const [claim, setClaim] = useState(rule?.claimTargetMinutes?.toString() ?? '');
  const [resolution, setResolution] = useState(rule?.resolutionTargetMinutes?.toString() ?? '');
  const [exclude, setExclude] = useState(rule?.excludeWaiting ?? false);
  const [activate, setActivate] = useState(priority === category.priority);
  const [pending, setPending] = useState(false), [result, setResult] = useState<'success' | 'error' | null>(null);
  function choose(value: TimingPriority) {
    const selected = category.rules.find((r) => r.priority === value);
    setPriority(value); setClaim(selected?.claimTargetMinutes?.toString() ?? ''); setResolution(selected?.resolutionTargetMinutes?.toString() ?? ''); setExclude(selected?.excludeWaiting ?? false); setActivate(value === category.priority); setResult(null);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId', hotelId); form.set('categoryId', category.id); form.set('priority', priority);
    form.set('claimTargetMinutes', claim); form.set('resolutionTargetMinutes', resolution);
    if (exclude) form.set('excludeWaiting', 'on');
    if (activate) form.set('activatePriority', 'on');
    const response = await saveTimingPolicy(form).catch(() => ({ ok: false as const }));
    if (response.ok) changed(response.value);
    setResult(response.ok ? 'success' : 'error'); setPending(false);
  }
  return <details className="scenario-panel"><summary>{category.name} · {labels[category.priority]}{category.active ? '' : ' · Pasif'}</summary>
    <form onSubmit={submit}>
      <Field id={'priority-'+category.id} label="Düzenlenecek öncelik kuralı">
        <select id={'priority-'+category.id} value={priority} disabled={pending} onChange={(e) => choose(e.target.value as TimingPriority)}>
          <option value="NORMAL">Normal</option><option value="HIGH">Yüksek</option>
        </select>
      </Field>
      <p>Yeni taleplerde etkin öncelik: {labels[category.priority]} · {effectiveDate(category.priorityEffectiveAt, zone)}.</p>
      <label><input type="checkbox" checked={activate} disabled={pending} onChange={e=>setActivate(e.target.checked)}/> Bu önceliği yeni talepler için etkinleştir</label>
      <Field id={'claim-'+category.id} label="İlk üstlenme hedefi (dakika)" hint="Boşsa hedef tanımlı değil.">
        <input id={'claim-'+category.id} type="number" min={1} max={525600} step={1} value={claim} disabled={pending} onChange={(e) => setClaim(e.target.value)} />
      </Field>
      <Field id={'resolution-'+category.id} label="Çözüm hedefi (dakika)" hint="Boşsa hedef tanımlı değil.">
        <input id={'resolution-'+category.id} type="number" min={1} max={525600} step={1} value={resolution} disabled={pending} onChange={(e) => setResolution(e.target.value)} />
      </Field>
      <label><input type="checkbox" checked={exclude} disabled={pending} onChange={(e) => setExclude(e.target.checked)} /> Beklemede geçen süreyi çözüm saatinden çıkar</label>
      <div className="panel" aria-live="polite">
        <h4>Örnek etki (yalnız önizleme)</h4>
        <p>İlk üstlenme: 5 dk · toplam çözüm: 30 dk · bekleme: 10 dk.</p>
        <p>İlk üstlenme: 5 dk{claim === '' ? ' · hedef yok' : ` / ${claim} dk · ${5 <= Number(claim) ? 'hedef içinde' : 'hedef aşıldı'}`}.</p>
        <p>Hedefe sayılan çözüm: {exclude ? 20 : 30} dk{resolution === '' ? ' · hedef yok' : ` / ${resolution} dk · ${(exclude ? 20 : 30) <= Number(resolution) ? 'hedef içinde' : 'hedef aşıldı'}`}.</p>
        <p>Kuralın son yürürlüğü: {effectiveDate(rule?.effectiveAt ?? null, zone)}. Kaydedilirse {activate || priority === category.priority ? 'yeni taleplere hemen uygulanır' : 'seçili öncelik etkinleştirildiğinde uygulanır'}; eski talepler değişmez.</p>
      </div>
      {result && <Feedback kind={result}>{result === 'success' ? 'Hedef politikası kaydedildi.' : 'Hedef politikası kaydedilemedi.'}</Feedback>}
      <Action type="submit" disabled={pending}>Hedef politikasını kaydet</Action>
    </form>
  </details>;
}

export default function TimingPolicy({ hotelId, initial }: { hotelId: string; initial: HotelTimingSettings }) {
  const [settings, setSettings] = useState(initial), [zone, setZone] = useState(initial.timeZone);
  const [pending, setPending] = useState(false), [result, setResult] = useState<'success' | 'error' | null>(null);
  async function saveZone(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setResult(null);
    const form = new FormData(); form.set('hotelId', hotelId); form.set('timeZone', zone.trim());
    const response = await saveTimingPolicy(form).catch(() => ({ ok: false as const }));
    if (response.ok) setSettings(response.value);
    setResult(response.ok ? 'success' : 'error'); setPending(false);
  }
  let zonePreview: string;
  try { zonePreview = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short', timeZone: zone.trim() }).format(new Date()); }
  catch { zonePreview = 'Geçersiz saat dilimi'; }
  return <section className="panel"><h2>Hedef süre ve saat dilimi</h2>
    <form onSubmit={saveZone}>
      <Field id="hotel-time-zone" label="Otel saat dilimi (IANA)" hint="Örn. Europe/Istanbul. Ayar yapılana kadar teknik varsayılan UTC kullanılır.">
        <input id="hotel-time-zone" required maxLength={100} value={zone} disabled={pending} onChange={(e) => setZone(e.target.value)} />
      </Field>
      <p>Yerel saat önizlemesi: {zonePreview}. Son yürürlük: {effectiveDate(settings.timeZoneEffectiveAt, settings.timeZone)}; kaydettiğiniz anda görüntüleme değişir, kayıtlı UTC zamanları değişmez.</p>
      {result && <Feedback kind={result}>{result === 'success' ? 'Saat dilimi kaydedildi.' : 'Geçerli saat dilimi girin ve tekrar deneyin.'}</Feedback>}
      <Action type="submit" disabled={pending}>Saat dilimini kaydet</Action>
    </form>
    <ShiftPolicy hotelId={hotelId} settings={settings} changed={setSettings} />
    <p>Hedefler isteğe bağlıdır; değişiklik yalnız yeni taleplere uygulanır. İtiraz penceresi ayrı ayardır.</p>
    {settings.categories.map((category) => <CategoryPolicy key={category.id} category={category} hotelId={hotelId} zone={settings.timeZone} changed={setSettings} />)}
  </section>;
}
