'use server';

import type { GuestRoomContext, RoomQrResolveInput, GuestRequestInput, GuestRequestReceipt } from '@tellboss/contracts';

export type GuestRoomResult =
  | { kind: 'OPEN'; context: GuestRoomContext }
  | { kind: 'INVALID' | 'UNAVAILABLE' | 'ERROR' };

export type GuestRequestError = 'INVALID_INPUT' | 'QR_INVALID' | 'QR_UNAVAILABLE' |
  'CATEGORY_UNAVAILABLE' | 'TARGET_UNAVAILABLE' | 'REQUEST_KEY_CONFLICT';
export type GuestRequestResult =
  | { kind: 'ACCEPTED'; receipt: GuestRequestReceipt }
  | { kind: 'REJECTED'; code: GuestRequestError }
  | { kind: 'ERROR' };

const knownErrors: Record<number, readonly GuestRequestError[]> = {
  400: ['INVALID_INPUT'],
  404: ['QR_INVALID'],
  410: ['QR_UNAVAILABLE'],
  409: ['CATEGORY_UNAVAILABLE', 'TARGET_UNAVAILABLE', 'REQUEST_KEY_CONFLICT'],
};

function apiUrl(path: string) {
  return new URL(path, process.env.API_URL ?? 'http://127.0.0.1:3001');
}

export async function getGuestRoomContext(form: FormData): Promise<GuestRoomResult> {
  const key = form.get('key');
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key)) return { kind: 'INVALID' };
  const input: RoomQrResolveInput = { key };
  try {
    const response = await fetch(apiUrl('/guest/room-context'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input), cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    if (response.status === 404) return { kind: 'INVALID' };
    if (response.status === 410) return { kind: 'UNAVAILABLE' };
    if (!response.ok) return { kind: 'ERROR' };
    const data: unknown = await response.json();
    if (data && typeof data === 'object' &&
        'hotelName' in data && typeof data.hotelName === 'string' &&
        'roomCode' in data && typeof data.roomCode === 'string' &&
        'context' in data && data.context === 'CREATE_REQUEST' &&
        'categories' in data && Array.isArray(data.categories) &&
        data.categories.every((c: unknown) => c && typeof c === 'object' && 'id' in c && typeof c.id === 'string' && 'name' in c && typeof c.name === 'string')) {
      return { kind: 'OPEN', context: {
        hotelName: data.hotelName, roomCode: data.roomCode, context: data.context,
        categories: data.categories.map((c) => ({ id: c.id as string, name: c.name as string })),
        guestLanguage: 'guestLanguage' in data && data.guestLanguage === 'en' ? 'en' : 'tr',
        receptionInstruction: 'receptionInstruction' in data && typeof data.receptionInstruction === 'string' ? data.receptionInstruction : null,
      } };
    }
    return { kind: 'ERROR' };
  } catch { return { kind: 'ERROR' }; }
}

// FormData keeps QR, request key and note out of URL and dev action argument logs.
export async function submitGuestRequest(form: FormData): Promise<GuestRequestResult> {
  const key = form.get('key');
  const requestKey = form.get('requestKey');
  const categoryId = form.get('categoryId');
  const language = form.get('language');
  const note = form.get('note');
  if (typeof key !== 'string' || typeof requestKey !== 'string' || typeof categoryId !== 'string' ||
      (language !== 'tr' && language !== 'en') || (note !== null && typeof note !== 'string')) {
    return { kind: 'REJECTED', code: 'INVALID_INPUT' };
  }
  const input: GuestRequestInput = { key, requestKey, categoryId, language, note };
  try {
    const response = await fetch(apiUrl('/guest/requests'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input), cache: 'no-store', signal: AbortSignal.timeout(15000),
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      if (data && typeof data === 'object' && 'code' in data && typeof data.code === 'string' &&
          knownErrors[response.status]?.includes(data.code as GuestRequestError)) {
        return { kind: 'REJECTED', code: data.code as GuestRequestError };
      }
      // Unknown response/server/connection failure can mean commit succeeded.
      return { kind: 'ERROR' };
    }
    if (data && typeof data === 'object' && 'accepted' in data && data.accepted === true &&
        'openedAt' in data && typeof data.openedAt === 'string' && Number.isFinite(Date.parse(data.openedAt))) {
      const tracking = 'tracking' in data ? data.tracking : undefined;
      if (tracking === null) return { kind: 'ACCEPTED', receipt: { accepted: true, openedAt: data.openedAt, tracking: null } };
      if (tracking && typeof tracking === 'object' && 'key' in tracking && typeof tracking.key === 'string' &&
          /^[A-Za-z0-9_-]{43}$/.test(tracking.key) && 'expiresAt' in tracking && typeof tracking.expiresAt === 'string' &&
          Number.isFinite(Date.parse(tracking.expiresAt))) {
        return { kind: 'ACCEPTED', receipt: { accepted: true, openedAt: data.openedAt, tracking: { key: tracking.key, expiresAt: tracking.expiresAt } } };
      }
    }
    return { kind: 'ERROR' };
  } catch { return { kind: 'ERROR' }; }
}
