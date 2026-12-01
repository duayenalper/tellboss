import type { Metadata } from 'next';
import RoomOpening from './room-opening';

export const metadata: Metadata = { title: 'Oda talep sayfası · Tellboss', referrer: 'no-referrer' };
export default function GuestRoomPage() {
  return <RoomOpening />;
}
