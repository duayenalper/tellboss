import { notFound } from 'next/navigation';
import ShiftDemo from './shift-demo';

export const dynamic = 'force-dynamic';

export default function ShiftPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <ShiftDemo />;
}
