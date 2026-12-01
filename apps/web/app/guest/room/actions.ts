'use server';

import type { GuestRoomContext, RoomQrResolveInput } from '@tellboss/contracts';

export type GuestRoomResult =
  | { kind: 'OPEN'; context: GuestRoomContext }
  | { kind: 'INVALID' | 'UNAVAILABLE' | 'ERROR' };

export async function getGuestRoomContext(form: FormData): Promise<GuestRoomResult> {
  const key = form.get('key');
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key)) return { kind: 'INVALID' };
  const input: RoomQrResolveInput = { key };
  try {
    const response = await fetch(new URL('/guest/room-context', process.env.API_URL ?? 'http://127.0.0.1:3001'), {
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
        'context' in data && data.context === 'CREATE_REQUEST') {
      return { kind: 'OPEN', context: { hotelName: data.hotelName, roomCode: data.roomCode, context: data.context } };
    }
    return { kind: 'ERROR' };
  } catch { return { kind: 'ERROR' }; }
}
