import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext } from '../api';
import NotificationInbox from './inbox';

export const dynamic = 'force-dynamic';
export default async function NotificationsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell home-shell"><h1>Bildirimler</h1><Feedback kind="error">Oturum kontrol edilemedi.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const selected = context.value.selected;
  if (!selected || !context.value.permissions.includes('requests.read')) redirect('/staff');
  return <NotificationInbox key={selected.hotelId + ':' + context.value.user.id + ':' + selected.role} hotelId={selected.hotelId} hotelName={selected.hotelName} />;
}
