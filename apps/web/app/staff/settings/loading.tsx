import { Feedback } from '../../demo/components';

export default function SettingsLoading() {
  return <main className="demo-shell guest-shell" aria-busy="true">
    <h1>Otel Ayarları</h1>
    <Feedback kind="loading">Seçili otelin yetkileri yükleniyor…</Feedback>
  </main>;
}
