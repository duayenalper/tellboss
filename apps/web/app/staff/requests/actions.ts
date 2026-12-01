'use server';

import type { StaffClaimResult } from '@tellboss/contracts';
import { staffApi, staffRequests } from '../api';

export async function readQueue(hotelId: string) {
  return staffRequests(hotelId);
}

export async function claimRequest(hotelId: string, requestId: string) {
  if (!hotelId || !requestId || hotelId.length > 128 || requestId.length > 128) return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  return staffApi<StaffClaimResult>('requests/' + encodeURIComponent(requestId) + '/claim', { method: 'POST', body: { hotelId } });
}
