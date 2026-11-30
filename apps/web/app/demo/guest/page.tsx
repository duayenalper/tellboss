import { notFound } from 'next/navigation';
import GuestDemo from './guest-demo';

export const dynamic = 'force-dynamic';

export default function GuestPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <GuestDemo />;
}
