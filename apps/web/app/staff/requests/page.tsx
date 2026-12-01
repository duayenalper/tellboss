import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext } from '../api';
import { errorMessage } from '../messages';
import Queue from './queue';

export const dynamic = 'force-dynamic';
export default async function RequestsPage() {
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell home-shell"><h1>İş kuyruğu</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback><Link href="/staff/requests">Yeniden dene</Link></main>;
  const hotel = context.value.selected;
  if (!hotel || !context.value.permissions.includes('requests.read')) redirect('/staff');
  return <Queue key={hotel.hotelId + ':' + context.value.user.id + ':' + hotel.role + ':' + hotel.departmentId} hotelId={hotel.hotelId} hotelName={hotel.hotelName} userId={context.value.user.id} canOpenReception={context.value.permissions.includes('requests.openReception')} canHandover={context.value.permissions.includes('requests.reassign')} />;
}
