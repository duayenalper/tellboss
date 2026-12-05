import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext, staffMemberships, confirmStaffScope } from '../api';
import { errorMessage } from '../messages';
import { MembershipRow } from '../forms';

export const dynamic = 'force-dynamic';

export default async function MembershipsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell guest-shell"><h1>Personel üyelikleri</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback><Link href="/staff">Personel alanı</Link></main>;
  if (!context.value.selected) redirect('/staff');
  if (!context.value.permissions.includes('memberships.read')) {
    return <main className="demo-shell guest-shell"><h1>Personel üyelikleri</h1><Feedback kind="error">Seçili otelde yönetici yetkisi gerekiyor.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  }
  const hotel = context.value.selected;
  const result = await staffMemberships(hotel.hotelId);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok && result.status === 403) redirect('/staff');
  await confirmStaffScope(hotel.hotelId, 'memberships.read');
  return <main className="demo-shell guest-shell" key={hotel.hotelId}>
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön</Link> · <Link href="/staff/settings" prefetch={false}>Otel Ayarları</Link>
    <h1>Personel üyelikleri</h1>
    <p>Seçili otel: <strong>{hotel.hotelName}</strong></p>
    <section className="panel">
      <h2>Üyelikler</h2>
      {context.value.permissions.includes('invitations.read') && <p><Link prefetch={false} href="/staff/invitations">Bekleyen davetleri gör ve personel davet et</Link></p>}
      <p className="muted">Pasifleştirme yalnız bu otelde geçerlidir; hesap ve geçmiş kayıtlar silinmez.</p>
      {result.ok
        ? result.value.length ? <ul className="staff-invite-list">
            {result.value.map((member) => <MembershipRow key={hotel.hotelId + ':' + member.userId} hotelId={hotel.hotelId} member={member} />)}
          </ul> : <Feedback kind="empty">Personel üyeliği yok.</Feedback>
        : <Feedback kind="error">{errorMessage(result.code)}</Feedback>}
    </section>
  </main>;
}
