import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReceptionOptions } from '@tellboss/contracts';
import { staffApi, staffContext } from '../../api';
import { Feedback } from '../../../demo/components';
import ReceptionForm from './reception-form';

export const dynamic = 'force-dynamic';
export default async function NewRequestPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell"><Feedback kind="error">Oturum kontrol edilemedi.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const hotel = context.value.selected;
  if (!hotel || !context.value.permissions.includes('requests.openReception')) redirect('/staff/requests');
  const options = await staffApi<ReceptionOptions>('reception/requests?hotelId=' + encodeURIComponent(hotel.hotelId));
  if (!options.ok && options.status === 403) redirect('/staff');
  if (!options.ok && options.status === 401) redirect('/staff/login');
  return <main className="demo-shell guest-shell"><Link className="back-link" href="/staff/requests">İş kuyruğuna dön</Link><h1>Oda adına talep aç</h1><p>Otel: {hotel.hotelName}</p>
    {options.ok ? (!options.value.rooms.length || !options.value.categories.length ? <Feedback kind="empty">Talep açmak için aktif oda ve yetkili görevliye yönlendirilebilen kategori gerekli. Otel yöneticinizden oda ve ekip ayarlarını kontrol etmesini isteyin.</Feedback> : <ReceptionForm key={hotel.hotelId} hotelId={hotel.hotelId} options={options.value} />) : <Feedback kind="error">Oda ve kategoriler yüklenemedi.</Feedback>}
  </main>;
}
