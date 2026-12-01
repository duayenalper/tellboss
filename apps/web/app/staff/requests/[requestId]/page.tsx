import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../../demo/components';
import { staffContext, staffRequestDetail } from '../../api';
import RequestDetail from './request-detail';

export const dynamic = 'force-dynamic';
export default async function DetailPage({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params;
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell guest-shell"><h1>Talep detayı</h1><Feedback kind="error">Talep yüklenemedi. Yeniden deneyin.</Feedback><Link href="/staff/requests">Kuyruğa dön</Link></main>;
  const hotel = context.value.selected;
  if (!hotel || !context.value.permissions.includes('requests.read')) redirect('/staff');
  const result = await staffRequestDetail(hotel.hotelId, requestId);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok && result.status === 403) redirect('/staff');
  if (!result.ok) return <main className="demo-shell guest-shell"><h1>Talep detayı</h1><Feedback kind="error">{result.status === 404 ? 'Talep bulunamadı veya kapsamınızda değil.' : 'Talep yüklenemedi. Yeniden deneyin.'}</Feedback><Link href="/staff/requests">Kuyruğa dön</Link></main>;
  return <RequestDetail key={hotel.hotelId + ':' + context.value.user.id + ':' + requestId} hotelId={hotel.hotelId} hotelName={hotel.hotelName} initial={result.value} canShareReceipt={context.value.permissions.includes('requests.openReception') && result.value.openedByUserId === context.value.user.id} />;
}
