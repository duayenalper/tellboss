import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext, staffInvitations } from '../api';
import { errorMessage } from '../messages';
import { CreateInvitationForm, InvitationRow } from '../forms';

export const dynamic = 'force-dynamic';
export default async function InvitationsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell guest-shell"><h1>Personel davetleri</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback><Link href="/staff">Personel alanı</Link></main>;
  if (context.value.selected?.role !== 'HOTEL_ADMIN') return <main className="demo-shell guest-shell"><h1>Personel davetleri</h1><Feedback kind="error">Seçili otelde yönetici yetkisi gerekiyor.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const result = await staffInvitations(context.value.selected.hotelId);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  return <main className="demo-shell guest-shell">
    <Link className="back-link" href="/staff">Personel alanına dön</Link>
    <h1>Personel davetleri</h1>
    <p>Seçili otel: <strong>{context.value.selected.hotelName}</strong></p>
    {result.ok ? <>
      <section className="panel"><h2>Yeni davet</h2><p className="muted">Bağlantı 48 saat geçerli, tek kullanımlıktır.</p><CreateInvitationForm hotelId={context.value.selected.hotelId} key={context.value.selected.hotelId} /></section>
      <section className="panel"><h2>Davet listesi</h2>
        {result.value.length ? <ul className="staff-invite-list">{result.value.map((invite) => <InvitationRow key={invite.id} invite={invite} />)}</ul> : <Feedback kind="empty">Henüz davet yok.</Feedback>}
      </section>
    </> : <Feedback kind="error">{errorMessage(result.code)}</Feedback>}
  </main>;
}
