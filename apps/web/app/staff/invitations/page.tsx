import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext, staffInvitations, staffOperations, confirmStaffScope } from '../api';
import { errorMessage } from '../messages';
import { CreateInvitationForm, InvitationRow } from '../forms';

export const dynamic = 'force-dynamic';
export default async function InvitationsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell guest-shell"><h1>Personel davetleri</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback><Link href="/staff">Personel alanı</Link></main>;
  if (!context.value.selected) redirect('/staff');
  if (!context.value.permissions.includes('invitations.read')) return <main className="demo-shell guest-shell"><h1>Personel davetleri</h1><Feedback kind="error">Seçili otelde yönetici yetkisi gerekiyor.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const [result, operations] = await Promise.all([staffInvitations(context.value.selected.hotelId), staffOperations(context.value.selected.hotelId)]);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok && result.status === 403) redirect('/staff');
  await confirmStaffScope(context.value.selected.hotelId, 'invitations.read');
  return <main className="demo-shell guest-shell" key={context.value.selected.hotelId}>
    <Link className="back-link" prefetch={false} href="/staff">Personel alanına dön</Link> · <Link href="/staff/settings" prefetch={false}>Otel Ayarları</Link>
    <h1>Personel davetleri</h1>
    {context.value.permissions.includes('memberships.read') && <p><Link href="/staff/memberships" prefetch={false}>Aktif ve pasif üyelikleri gör</Link></p>}
    <p>Seçili otel: <strong>{context.value.selected.hotelName}</strong></p>
    {result.ok ? <>
      {context.value.permissions.includes('invitations.create') && <section className="panel"><h2>Yeni davet</h2><p className="muted">Bağlantı 48 saat geçerli, tek kullanımlıktır.</p>{operations.ok ? <CreateInvitationForm hotelId={context.value.selected.hotelId} departments={operations.value.departments} key={context.value.selected.hotelId} /> : <Feedback kind="error">{errorMessage(operations.code)}</Feedback>}</section>}
      <section className="panel"><h2>Davet listesi</h2>
        {result.value.length ? <ul className="staff-invite-list">{result.value.map((invite) => <InvitationRow key={invite.id} invite={invite} canRenew={context.value.permissions.includes('invitations.renew')} />)}</ul> : <Feedback kind="empty">Henüz davet yok.</Feedback>}
      </section>
    </> : <Feedback kind="error">{errorMessage(result.code)}</Feedback>}
  </main>;
}
