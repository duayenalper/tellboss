'use server';

import type { StaffClaimResult, StaffResolveInput, StaffResolveResult } from '@tellboss/contracts';
import { staffApi, staffRequests } from '../api';

export async function readQueue(hotelId: string) {
  return staffRequests(hotelId);
}

export async function claimRequest(hotelId: string, requestId: string) {
  if (!hotelId || !requestId || hotelId.length > 128 || requestId.length > 128) return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  return staffApi<StaffClaimResult>('requests/' + encodeURIComponent(requestId) + '/claim', { method: 'POST', body: { hotelId } });
}


export async function resolveRequest(form: FormData) {
  const hotelId = form.get('hotelId');
  const requestId = form.get('requestId');
  const guestMessage = form.get('guestMessage');
  const internalNote = form.get('internalNote');
  if (typeof hotelId !== 'string' || typeof requestId !== 'string' || !hotelId || !requestId ||
      hotelId.length > 128 || requestId.length > 128 || typeof guestMessage !== 'string' ||
      !guestMessage.trim() || guestMessage.length > 1000 || (internalNote !== null && typeof internalNote !== 'string')) {
    return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  }
  const body: StaffResolveInput = { hotelId, guestMessage, internalNote };
  return staffApi<StaffResolveResult>('requests/' + encodeURIComponent(requestId) + '/resolve', { method: 'POST', body });
}
