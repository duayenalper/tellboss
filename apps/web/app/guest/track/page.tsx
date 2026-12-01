import type { Metadata } from 'next';
import Tracking from './tracking';

export const metadata: Metadata = { title: 'Talep takibi · Tellboss', referrer: 'no-referrer', robots: { index: false, follow: false } };
export default function GuestTrackingPage() { return <Tracking />; }
