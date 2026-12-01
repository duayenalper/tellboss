import type { RequestTiming, TimingMetric } from '@tellboss/contracts';

export function duration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const remainder = ms % 1000;
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + (remainder ? '.' + String(remainder).padStart(3, '0') : '') + ' dk:sn';
}
export function hotelDate(value: string | null, timeZone: string) {
  return value ? new Date(value).toLocaleString('tr-TR', { timeZone, timeZoneName: 'short' }) : '—';
}
function Metric({ label, metric }: { label: string; metric: TimingMetric }) {
  const state = { RUNNING: 'Devam ediyor', PAUSED: 'Beklemede duraklatıldı', FINISHED: 'Tamamlandı' }[metric.state];
  const result = metric.result === 'NO_TARGET' ? 'Hedef tanımlı değil' : metric.result === 'EXCEEDED' ? 'Hedef aşıldı' : metric.state === 'FINISHED' ? 'Hedef içinde tamamlandı' : 'Hedef içinde';
  return <div><strong>{label}</strong><p>{duration(metric.elapsedMs)} · {state} · {metric.targetMs === null ? result : 'Hedef: ' + duration(metric.targetMs) + ' · ' + result}</p></div>;
}
export function TimingSummary({ timing, detailed = false }: { timing: RequestTiming; detailed?: boolean }) {
  return <div>
    <p>Öncelik: {timing.priority === 'HIGH' ? 'Yüksek' : timing.priority === 'NORMAL' ? 'Normal' : 'Eski kayıt · politika sabitlenmemiş'}</p>
    <Metric label="İlk üstlenme" metric={timing.firstClaim} />
    <Metric label="Hedefe sayılan çözüm" metric={timing.resolution} />
    <p>Toplam geçen süre: {duration(timing.totalElapsedMs)}</p>
    {detailed && <>
      <p>Çözüm çalışma aralıkları: {duration(timing.activeElapsedMs)} · Bekleme: {duration(timing.waitingMs)} · {timing.excludeWaiting === null ? 'Eski kayıt: bekleme politikası sabitlenmemiş; ham süre' : timing.excludeWaiting ? 'Bekleme hedef saatine dahil değil' : 'Bekleme hedef saatine dahil'}</p>
      <p>Hesap anı: {hotelDate(timing.evaluatedAt, timing.timeZone)}</p>
      <ol>{timing.cycles.map((cycle, index) => <li key={cycle.startedAt}>
        {index === 0 ? 'İlk çözüm aralığı' : (index + 1) + '. çalışma aralığı'}: {hotelDate(cycle.startedAt, timing.timeZone)} → {cycle.resolvedAt ? hotelDate(cycle.resolvedAt, timing.timeZone) : 'Devam ediyor'}
        <p>Geçen {duration(cycle.elapsedMs)} · bekleme {duration(cycle.waitingMs)} · hedefe sayılan {duration(cycle.countedMs)}</p>

      </li>)}</ol>
    </>}
  </div>;
}
