'use server';

import type { StaffClaimResult, StaffResolveInput, StaffResolveResult, StaffHandoverInput, StaffHandoverResult, StaffWaitInput, StaffWaitResult, ReceptionRequestReceipt } from '@tellboss/contracts';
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
  const rawVersion = form.get('expectedVersion');
  const body: StaffResolveInput = { hotelId, guestMessage, internalNote, ...(typeof rawVersion === 'string' && /^\d+$/.test(rawVersion) ? { expectedVersion: Number(rawVersion) } : {}) };
  return staffApi<StaffResolveResult>('requests/' + encodeURIComponent(requestId) + '/resolve', { method: 'POST', body });
}

export async function changeOwnership(form: FormData) {
  const hotelId = form.get('hotelId');
  const requestId = form.get('requestId');
  const action = form.get('action');
  const targetId = form.get('targetId');
  const reason = form.get('reason');
  const operationKey = form.get('operationKey');
  const rawVersion = form.get('expectedVersion');
  if (typeof hotelId !== 'string' || typeof requestId !== 'string' || !hotelId || !requestId ||
      (action !== 'route' && action !== 'reassign') || typeof targetId !== 'string' || typeof reason !== 'string' ||
      typeof operationKey !== 'string' || typeof rawVersion !== 'string' || !/^\d+$/.test(rawVersion)) {
    return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  }
  const body: StaffHandoverInput = { hotelId, targetId, reason, operationKey, expectedVersion: Number(rawVersion) };
  return staffApi<StaffHandoverResult>('requests/' + encodeURIComponent(requestId) + '/' + action, { method: 'POST', body });
}

export async function changeWait(form: FormData) {
  const hotelId = form.get('hotelId'), requestId = form.get('requestId'), expected = form.get('expectedVersion'), action = form.get('action');
  const reason = form.get('reason'), guestMessage = form.get('guestMessage');
  if (typeof hotelId !== 'string' || typeof requestId !== 'string' || typeof expected !== 'string' || !/^\d+$/.test(expected) ||
      (action !== 'wait' && action !== 'resume')) return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  const body: StaffWaitInput = { hotelId, expectedVersion: Number(expected), ...(typeof reason === 'string' ? { reason } : {}), ...(typeof guestMessage === 'string' ? { guestMessage } : {}) };
  return staffApi<StaffWaitResult>('requests/' + encodeURIComponent(requestId) + '/' + action, { method: 'POST', body });
}

export async function receptionReceipt(hotelId: string, requestId: string) {
  return staffApi<ReceptionRequestReceipt>('reception/requests/' + encodeURIComponent(requestId) + '/receipt?hotelId=' + encodeURIComponent(hotelId));
}
