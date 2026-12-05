import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { OperationCategory, HotelClosurePolicy, HotelTimingSettings, NotificationPolicy as NotificationPolicyValue } from '@tellboss/contracts';
import { Feedback } from '../../demo/components';
import { staffContext, staffOperations, staffApi, confirmStaffScope } from '../api';
import { errorMessage } from '../messages';
import { OperationForm } from './forms';
import ClosurePolicy from './closure-policy';
import TimingPolicy from './timing-policy';
import NotificationPolicy from './notification-policy';

export const dynamic = 'force-dynamic';
function target(category: OperationCategory) {
  const route = category.effectiveTarget;
  if (route.kind === 'INACTIVE') return 'Pasif · yeni talep açılmaz';
  if (route.kind === 'UNAVAILABLE') return 'Yönlendirilemez · yetkili aktif görevli gerekli';
  return route.departmentName + (route.kind === 'FALLBACK' ? ' · yedek' : '');
}

export default async function OperationsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell home-shell"><h1>Operasyon tanımları</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback></main>;
  if (!context.value.selected) redirect('/staff');
  if (!context.value.permissions.includes('operations.manage')) return <main className="demo-shell home-shell"><h1>Operasyon tanımları</h1><Feedback kind="error">Seçili otelde yönetici yetkisi gerekiyor.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const hotel = context.value.selected;
  const result = await staffOperations(hotel.hotelId);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok && result.status === 403) redirect('/staff');
  if (!result.ok) return <main className="demo-shell home-shell"><h1>Operasyon tanımları</h1><Feedback kind="error">{errorMessage(result.code)}</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const { rooms, departments, categories, receptionFallback } = result.value;
  const [closure, timing, notifications] = await Promise.all([staffApi<HotelClosurePolicy>('closure-policy?hotelId=' + encodeURIComponent(hotel.hotelId)), staffApi<HotelTimingSettings>('timing-policy?hotelId=' + encodeURIComponent(hotel.hotelId)), staffApi<NotificationPolicyValue>('notification-policy?hotelId=' + encodeURIComponent(hotel.hotelId))]);
  await confirmStaffScope(hotel.hotelId, 'operations.manage');
  return <main className="demo-shell home-shell" key={hotel.hotelId}>
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön</Link> · <Link href="/staff/settings" prefetch={false}>Otel Ayarları</Link>
    <h1>Operasyon tanımları</h1><p><Link href="/staff/operations/import">Oda ve departman CSV aktarımı</Link></p>
    <p>Seçili otel: <strong>{hotel.hotelName}</strong></p>
    {receptionFallback
      ? <Feedback kind="success">Aktif resepsiyon yedeği: {receptionFallback.name} · {result.value.setupQueues.find(q => q.departmentId === receptionFallback.id)?.activeRecipients ?? 0} uygun görevli</Feedback>
      : <Feedback kind="error">Aktif resepsiyon yedeği yok. Departmanlar bölümünde bir aktif departmanı resepsiyon yedeği olarak işaretleyip kaydedin.</Feedback>}
    <h2 id="request-rules">Talep kuralları</h2>
    {closure.ok ? <ClosurePolicy hotelId={hotel.hotelId} initial={closure.value} /> : <Feedback kind="error">Kapanış ayarı okunamadı.</Feedback>}
    {timing.ok ? <TimingPolicy key={hotel.hotelId + timing.value.categories.map((c) => c.id + c.name + c.active).join()} hotelId={hotel.hotelId} initial={timing.value} /> : <Feedback kind="error">Hedef ayarları okunamadı.</Feedback>}
    {notifications.ok ? <NotificationPolicy hotelId={hotel.hotelId} initial={notifications.value} /> : <Feedback kind="error">Yükseltme ayarı okunamadı.</Feedback>}
    <section className="panel" aria-labelledby="rooms-heading">
      <h2 id="rooms-heading">Odalar</h2>
      <p className="muted">Kod aynı otelde benzersizdir. Pasif oda yeni işlemlerde seçilmez.</p>
      {!rooms.length && <Feedback kind="empty">Oda kaydı yok.</Feedback>}
      {rooms.map((room) => <details className="scenario-panel" key={room.id}>
        <summary>Oda {room.code} · <span className="activity-state" data-active={room.active}>{room.active ? 'Aktif' : 'Pasif'}</span></summary>
        <OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="rooms" record={{ id: room.id, label: room.code, active: room.active }} />
        <p><Link prefetch={false} href={'/staff/operations/rooms/' + encodeURIComponent(room.id) + '/qr'}>Oda QR kartı · Önizle / Yazdır</Link></p>
      </details>)}
      <details className="scenario-panel"><summary>Yeni oda</summary><OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="rooms" /></details>
    </section>
    <section className="panel" aria-labelledby="departments-heading">
      <h2 id="departments-heading">Departmanlar</h2><p><Link href="/staff/invitations" prefetch={false}>Personel davet et</Link> · <Link href="/staff/memberships" prefetch={false}>Üyelikleri gör</Link></p>
      <p className="muted">Yedek kimliğe bağlıdır; adı değişebilir. Bir otelde tek resepsiyon yedeği atanır.</p>
      {!departments.length && <Feedback kind="empty">Departman kaydı yok.</Feedback>}
      {departments.map((department) => {
        const affected = categories.filter((c) => c.active && c.primaryDepartmentId === department.id);
        return <details className="scenario-panel" key={department.id}>
          <summary>{department.name} · <span className="activity-state" data-active={department.active}>{department.active ? 'Aktif' : 'Pasif'}</span>{department.isReception ? ' · Resepsiyon yedeği' : ''}</summary>
          {affected.length > 0 && <p className="hint">{department.active ? 'Pasifleştirilirse uygun görevli bulunan yedeğe yönlenecek (yoksa yeni talep alınmaz)' : 'Pasif birincil hedefe bağlı kategoriler'}: {affected.map((c) => c.name).join(', ')}</p>}
          {department.isReception && <p className="hint">Bu yedek pasif veya işaretsiz olursa uygun görevli bulunan başka aktif yedek seçilene kadar uygun birincil hedefi olmayan kategoriler yönlendirilemez.</p>}
          <OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="departments" record={{ id: department.id, label: department.name, active: department.active, isReception: department.isReception }} />
        </details>;
      })}
      <details className="scenario-panel"><summary>Yeni departman</summary><OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="departments" /></details>
    </section>
    <section className="panel" aria-labelledby="categories-heading">
      <h2 id="categories-heading">Hizmet kategorileri</h2>
      <p className="muted">Etkin hedef sunucunun yönlendirme sonucudur. Pasif eşlemeler geçmiş için korunur.</p>
      {!categories.length && <Feedback kind="empty">Kategori kaydı yok.</Feedback>}
      {categories.map((category) => {
        const primary = departments.find((d) => d.id === category.primaryDepartmentId);
        return <details className="scenario-panel" key={category.id}>
          <summary>{category.name} → {target(category)}</summary>
          <p>Durum: <span className="activity-state" data-active={category.active}>{category.active ? 'Aktif' : 'Pasif'}</span></p>
          <p>Birincil eşleme: {primary ? primary.name + (primary.active ? '' : ' (pasif)') : 'Yok'} · {result.value.setupQueues.find(q => q.departmentId === primary?.id)?.activeRecipients ?? 0} uygun aktif görevli</p>
          <p>Etkin hedef: {target(category)} · {result.value.setupQueues.find(q => q.departmentId === category.effectiveTarget.departmentId)?.activeRecipients ?? 0} uygun aktif görevli</p>
          {category.active && category.effectiveTarget.kind === 'UNAVAILABLE' && <Feedback kind="error">Yeni talep alınamaz. <Link href="/staff/invitations" prefetch={false}>Ekip davetlerini yönetin</Link> veya birincil eşlemeyi düzeltin.</Feedback>}
          <OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="categories" record={{ id: category.id, label: category.name, active: category.active, primaryDepartmentId: category.primaryDepartmentId }} departments={departments} />
        </details>;
      })}
      <details className="scenario-panel"><summary>Yeni kategori</summary><OperationForm key={result.value.revision} revision={result.value.revision} hotelId={hotel.hotelId} kind="categories" departments={departments} /></details>
    </section>
  </main>;
}
