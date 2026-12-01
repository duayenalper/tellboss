import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../demo/components';
import { staffContext } from './api';
import { errorMessage, roleLabels } from './messages';
import { HotelSelection, LogoutForm } from './forms';

export const dynamic = 'force-dynamic';
export default async function StaffPage() {
  const result = await staffContext();
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok) return <main className="demo-shell guest-shell"><h1>Personel alanı</h1><Feedback kind="error">{errorMessage(result.code)}</Feedback><Link href="/staff">Yeniden dene</Link></main>;
  const context = result.value;
  return <main className="demo-shell guest-shell">
    <Link className="back-link" href="/">Tellboss ana sayfası</Link>
    <h1>Personel alanı</h1>
    <p>Merhaba, {context.user.displayName}.</p>
    <section className="panel">
      {context.accessLost && <Feedback kind="error">
        Önceki seçili otel üyeliğiniz artık aktif değil. {context.memberships.length ? 'Çalışmaya devam etmek için başka aktif otelinizi seçin.' : 'Aktif otel üyeliğiniz kalmadı. Otel yöneticinizle görüşün.'}
      </Feedback>}
      {context.selected ? <>
        <h2>{context.selected.hotelName}</h2>
        <p>Rol: <strong>{roleLabels[context.selected.role]}</strong></p>
        {context.selected.departmentScope && <p>Departman kapsamı: {context.selected.departmentScope}</p>}
        {context.permissions.includes('requests.read') && <><p><Link prefetch={false} href="/staff/requests">İş kuyruğunu aç</Link></p><p><Link prefetch={false} href="/staff/notifications">Bildirim kutusu</Link></p></>}
        {context.selected.role==='HOTEL_ADMIN' && <p><Link href="/staff/privacy">Veri ve gizlilik</Link> · <Link href="/staff/hotel-management">Müşteri ve otel yönetimi</Link></p>}
        {context.permissions.includes('reports.read') && <p><Link prefetch={false} href="/staff/manager">Yönetici görünümü</Link></p>}
        {context.permissions.includes('invitations.read') && <p><Link prefetch={false} href="/staff/invitations">Personel davetlerini yönet</Link></p>}
        {context.permissions.includes('memberships.read') && <p><Link prefetch={false} href="/staff/memberships">Personel üyeliklerini yönet</Link></p>}
        {context.permissions.includes('operations.manage') && <p><Link prefetch={false} href="/staff/operations">Operasyon tanımlarını yönet</Link></p>}
      </> : context.memberships.length > 0 ? <h2>Önce otel seçin</h2> : null}
      <HotelSelection context={context} />
    </section>
    <LogoutForm />
  </main>;
}
