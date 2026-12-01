'use server';

import type { GuestTrackingView } from '@tellboss/contracts';

export type TrackingResult = { kind: 'OPEN'; view: GuestTrackingView } | { kind: 'UNAVAILABLE' | 'ERROR' };

export async function getGuestTracking(form: FormData): Promise<TrackingResult> {
  const key = form.get('key');
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key)) return { kind: 'UNAVAILABLE' };
  try {
    const response = await fetch(new URL('/guest/tracking', process.env.API_URL ?? 'http://127.0.0.1:3001'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }),
      cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    const data: unknown = await response.json();
    if (response.status === 404 && data && typeof data === 'object' && 'code' in data && data.code === 'TRACKING_UNAVAILABLE') return { kind: 'UNAVAILABLE' };
    if (!response.ok) return { kind: 'ERROR' };
    if (data && typeof data === 'object' && 'category' in data && typeof data.category === 'string' &&
      'status' in data && (data.status === 'OPEN' || data.status === 'IN_PROGRESS' || data.status === 'RESOLVED') && 'updatedAt' in data && typeof data.updatedAt === 'string' &&
      Number.isFinite(Date.parse(data.updatedAt)) && 'guestMessage' in data && (data.guestMessage === null || typeof data.guestMessage === 'string')) {
      return { kind: 'OPEN', view: { category: data.category, status: data.status, updatedAt: data.updatedAt, guestMessage: data.guestMessage } };
    }
    return { kind: 'ERROR' };
  } catch { return { kind: 'ERROR' }; }
}
