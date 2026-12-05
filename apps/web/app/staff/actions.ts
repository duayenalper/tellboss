'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import type { StaffContext, StaffLoginInput, StaffLoginResponse, StaffSelectInput, StaffInvitationInput, StaffInvitationLink, StaffAcceptInput, StaffInvitationAcceptance, StaffRole, StaffSuccess, StaffDeactivateInput, OperationInput, OperationSnapshot, OperationKind, RoomQrInput, RoomQrSnapshot, GuestPresentationInput } from '@tellboss/contracts';
import { staffApi, sessionCookie } from './api';
import { errorMessage, type ActionState } from './messages';

const text = (form: FormData, name: string) => String(form.get(name) ?? '');
const error = (code: string): ActionState => ({ message: errorMessage(code) });

function refreshStaff() {
  revalidatePath('/staff', 'layout');
}

function managementError(code: string): ActionState {
  if (code === 'SESSION_REQUIRED') redirect('/staff/login');
  if (['HOTEL_ACCESS_DENIED', 'HOTEL_NOT_SELECTED', 'ADMIN_REQUIRED'].includes(code)) {
    refreshStaff();
    redirect('/staff');
  }
  return error(code);
}

export async function loginAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffLoginInput = { email: text(form, 'email'), password: text(form, 'password') };
  const result = await staffApi<StaffLoginResponse>('login', { method: 'POST', body: input, authenticated: false });
  if (!result.ok) return error(result.code);
  const jar = await cookies();
  // Best-effort revoke the prior browser session before replacing the cookie.
  if (jar.has(sessionCookie)) await staffApi<StaffSuccess>('logout', { method: 'POST' });
  jar.set(sessionCookie, result.value.sessionToken, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
    path: '/', expires: new Date(result.value.expiresAt),
  });
  const invitedHotel = text(form, 'invitedHotelId');
  if (invitedHotel && result.value.context.memberships.some(m => m.hotelId === invitedHotel && m.role === 'HOTEL_ADMIN')) {
    const selection = await staffApi<StaffContext>('select-hotel', { method: 'POST', body: { hotelId: invitedHotel } });
    if (selection.ok) { refreshStaff(); redirect('/staff/settings'); }
  }
  redirect('/staff');
}

export async function selectHotelAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffSelectInput = { hotelId: text(form, 'hotelId') };
  const result = await staffApi<StaffContext>('select-hotel', { method: 'POST', body: input });
  if (!result.ok) {
    if (result.code === 'SESSION_REQUIRED') redirect('/staff/login');
    refreshStaff();
    return error(result.code);
  }
  refreshStaff();
  redirect(text(form, 'destination') === 'settings' ? '/staff/settings' : '/staff');
}

export async function logoutAction(_: ActionState): Promise<ActionState> {
  const result = await staffApi<StaffSuccess>('logout', { method: 'POST' });
  if (!result.ok && result.status !== 401) return error(result.code);
  (await cookies()).delete(sessionCookie);
  refreshStaff();
  redirect('/staff/login');
}

export async function createInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffInvitationInput = {
    email: text(form, 'email'), role: text(form, 'role') as StaffRole, hotelId: text(form, 'hotelId'),
    departmentId: text(form, 'departmentId').trim() || null,
  };
  const result = await staffApi<StaffInvitationLink>('invitations', { method: 'POST', body: input });
  if (!result.ok) return managementError(result.code);
  refreshStaff();
  return { link: '/staff/invite#' + result.value.token };
}

export async function renewInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const id = text(form, 'id');
  if (!id || id.length > 128) return error('INVALID_INPUT');
  const result = await staffApi<StaffInvitationLink>('invitations/' + encodeURIComponent(id) + '/renew', { method: 'POST' });
  if (!result.ok) return managementError(result.code);
  refreshStaff();
  return { link: '/staff/invite#' + result.value.token };
}

export async function acceptInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffAcceptInput = {
    token: text(form, 'token'), email: text(form, 'email'), password: text(form, 'password'),
    displayName: text(form, 'displayName'),
  };
  const result = await staffApi<StaffInvitationAcceptance>('invitations/accept', { method: 'POST', body: input, authenticated: false });
  if (!result.ok) return error(result.code);
  return { accepted: true, acceptanceHotelId: result.value.hotelId, acceptanceAdmin: result.value.role === 'HOTEL_ADMIN' };
}

export async function deactivateMembershipAction(_: ActionState, form: FormData): Promise<ActionState> {
  const userId = text(form, 'userId');
  if (!userId || userId.length > 128) return error('INVALID_INPUT');
  const input: StaffDeactivateInput = { hotelId: text(form, 'hotelId') };
  const result = await staffApi<StaffSuccess>('memberships/' + encodeURIComponent(userId) + '/deactivate', {
    method: 'POST', body: input,
  });
  if (!result.ok) return managementError(result.code);
  refreshStaff();
  return { deactivated: true };
}

export async function saveOperationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const kind = text(form, 'kind');
  if (!['rooms', 'departments', 'categories'].includes(kind)) return { message: 'Kayıt türü geçerli değil.' };
  const id = text(form, 'id');
  const input: OperationInput = {
    hotelId: text(form, 'hotelId'), expectedRevision: text(form, 'expectedRevision'), label: text(form, 'label'), active: text(form, 'active') === 'true',
    ...(kind === 'departments' ? { isReception: form.get('isReception') === 'on' } : {}),
    ...(kind === 'categories' ? { primaryDepartmentId: text(form, 'primaryDepartmentId') || null } : {}),
  };
  const path = 'operations/' + (kind as OperationKind) + (id ? '/' + encodeURIComponent(id) : '');
  const result = await staffApi<OperationSnapshot>(path, { method: 'POST', body: input });
  if (!result.ok) return result.code === 'INVALID_INPUT' ? { message: 'Ad/kod ve durum bilgilerini kontrol edin.' } : managementError(result.code);
  refreshStaff();
  return { saved: true };
}

export async function changeRoomQrAction(_: ActionState, form: FormData): Promise<ActionState> {
  const roomId = text(form, 'roomId');
  const action = text(form, 'action');
  if (!roomId || roomId.length > 128 || !['create', 'rotate', 'revoke'].includes(action)) return error('INVALID_INPUT');
  const input: RoomQrInput = { hotelId: text(form, 'hotelId'), action: action as RoomQrInput['action'] };
  const result = await staffApi<RoomQrSnapshot>('rooms/' + encodeURIComponent(roomId) + '/qr', { method: 'POST', body: input });
  if (!result.ok) return managementError(result.code);
  const path = '/staff/operations/rooms/' + encodeURIComponent(roomId) + '/qr';
  revalidatePath(path);
  revalidatePath('/staff/operations');
  return { qrMessage: action === 'rotate' ? 'Eski QR iptal edildi; yeni kart etkin. Yeniden yazdırıp eski baskıyı kaldırın.'
    : action === 'revoke' ? 'Kart iptal edildi; eski baskı artık oda açılışı sağlamaz.'
    : 'Aktif kart hazır. Önizleme ve tekrar baskı anahtarı değiştirmez.' };
}

export async function savePresentationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const roomId = text(form, 'roomId');
  const input: GuestPresentationInput = {
    hotelId: text(form, 'hotelId'), guestLanguage: text(form, 'guestLanguage') as GuestPresentationInput['guestLanguage'],
    receptionInstruction: text(form, 'receptionInstruction').trim() || null,
    expectedGuestLanguage: text(form, 'expectedGuestLanguage') as GuestPresentationInput['expectedGuestLanguage'],
    expectedReceptionInstruction: text(form, 'expectedReceptionInstruction') || null,
  };
  const result = await staffApi<RoomQrSnapshot>('rooms/' + encodeURIComponent(roomId) + '/presentation', { method: 'POST', body: input });
  if (!result.ok) return managementError(result.code);
  refreshStaff();
  return { saved: true };
}
