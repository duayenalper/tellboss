'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import type { StaffContext, StaffLoginInput, StaffLoginResponse, StaffSelectInput, StaffInvitationInput, StaffInvitationLink, StaffAcceptInput, StaffRole, StaffSuccess } from '@tellboss/contracts';
import { staffApi, sessionCookie } from './api';
import { errorMessage, type ActionState } from './messages';

const text = (form: FormData, name: string) => String(form.get(name) ?? '');
const error = (code: string): ActionState => ({ message: errorMessage(code) });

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
  redirect('/staff');
}

export async function selectHotelAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffSelectInput = { hotelId: text(form, 'hotelId') };
  const result = await staffApi<StaffContext>('select-hotel', { method: 'POST', body: input });
  if (!result.ok) return error(result.code);
  revalidatePath('/staff');
  redirect('/staff');
}

export async function logoutAction(_: ActionState): Promise<ActionState> {
  const result = await staffApi<StaffSuccess>('logout', { method: 'POST' });
  if (!result.ok && result.status !== 401) return error(result.code);
  (await cookies()).delete(sessionCookie);
  redirect('/staff/login');
}

export async function createInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffInvitationInput = {
    email: text(form, 'email'), role: text(form, 'role') as StaffRole, hotelId: text(form, 'hotelId'),
    departmentScope: text(form, 'departmentScope').trim() || null,
  };
  const result = await staffApi<StaffInvitationLink>('invitations', { method: 'POST', body: input });
  if (!result.ok) return error(result.code);
  revalidatePath('/staff/invitations');
  return { link: '/staff/invite#' + result.value.token };
}

export async function renewInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const id = text(form, 'id');
  if (!id || id.length > 128) return error('INVALID_INPUT');
  const result = await staffApi<StaffInvitationLink>('invitations/' + encodeURIComponent(id) + '/renew', { method: 'POST' });
  if (!result.ok) return error(result.code);
  revalidatePath('/staff/invitations');
  return { link: '/staff/invite#' + result.value.token };
}

export async function acceptInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input: StaffAcceptInput = {
    token: text(form, 'token'), email: text(form, 'email'), password: text(form, 'password'),
    displayName: text(form, 'displayName'),
  };
  const result = await staffApi<StaffSuccess>('invitations/accept', { method: 'POST', body: input, authenticated: false });
  if (!result.ok) return error(result.code);
  return { accepted: true };
}
