'use server';

import type { GuestTrackingView, GuestTrackingActionResult, GuestTrackingActionInput } from '@tellboss/contracts';

export type TrackingResult = { kind: 'OPEN'; view: GuestTrackingView } | { kind: 'UNAVAILABLE' | 'ERROR' };
export type TrackingActionResult = { kind: 'RESULT'; result: GuestTrackingActionResult } | { kind: 'UNAVAILABLE' | 'ERROR' };

function project(value: unknown): GuestTrackingView | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data.category !== 'string' || typeof data.timeZone !== 'string' || !['OPEN','IN_PROGRESS','WAITING','RESOLVED','CLOSED'].includes(String(data.status)) ||
    typeof data.updatedAt !== 'string' || !Number.isFinite(Date.parse(data.updatedAt)) ||
    (data.guestMessage !== null && typeof data.guestMessage !== 'string') ||
    typeof data.decisionVersion !== 'number' || !Number.isSafeInteger(data.decisionVersion) ||
    (data.objectionDeadline !== null && (typeof data.objectionDeadline !== 'string' || !Number.isFinite(Date.parse(data.objectionDeadline)))) ||
    !Array.isArray(data.actions) || !data.actions.every((action) => ['approve','dispute','newRequest'].includes(action))) return null;
  return { category: data.category, timeZone: data.timeZone, status: data.status as GuestTrackingView['status'], updatedAt: data.updatedAt, guestMessage: data.guestMessage,
    decisionVersion: data.decisionVersion, objectionDeadline: data.objectionDeadline, autoCloseEnabled: data.autoCloseEnabled === true, actions: data.actions };
}

async function call(path: string, body: unknown) {
  return fetch(new URL(path, process.env.API_URL ?? 'http://127.0.0.1:3001'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(10000),
  });
}

export async function getGuestTracking(form: FormData): Promise<TrackingResult> {
  const key = form.get('key');
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key)) return { kind: 'UNAVAILABLE' };
  try {
    const response = await call('/guest/tracking', { key });
    const data = await response.json();
    if (response.status === 404 && data?.code === 'TRACKING_UNAVAILABLE') return { kind: 'UNAVAILABLE' };
    const view = response.ok ? project(data) : null;
    return view ? { kind: 'OPEN', view } : { kind: 'ERROR' };
  } catch { return { kind: 'ERROR' }; }
}

export async function actGuestTracking(form: FormData): Promise<TrackingActionResult> {
  const key = form.get('key'), action = form.get('action'), raw = form.get('expectedVersion'), reason = form.get('reason');
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key)) return { kind: 'UNAVAILABLE' };
  if ((action !== 'approve' && action !== 'dispute' && action !== 'newRequest') || typeof raw !== 'string' || !/^\d+$/.test(raw)) return { kind: 'ERROR' };
  const body: GuestTrackingActionInput = { key, action, expectedVersion: Number(raw), ...(typeof reason === 'string' ? { reason } : {}) };
  try {
    const response = await call('/guest/tracking/action', body);
    const data = await response.json();
    if (response.status === 404 && data?.code === 'TRACKING_UNAVAILABLE') return { kind: 'UNAVAILABLE' };
    const view = response.ok ? project(data?.view) : null;
    if (!view || !['APPLIED','STALE','ALREADY_APPLIED'].includes(data?.outcome)) return { kind: 'ERROR' };
    const t = data.newTracking;
    if (t !== null && (!t || typeof t.key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(t.key) || typeof t.expiresAt !== 'string' || !Number.isFinite(Date.parse(t.expiresAt)))) return { kind: 'ERROR' };
    return { kind: 'RESULT', result: { outcome: data.outcome, view, newTracking: t === null ? null : { key: t.key, expiresAt: t.expiresAt } } };
  } catch { return { kind: 'ERROR' }; }
}
