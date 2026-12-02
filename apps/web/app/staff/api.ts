import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { StaffContext, StaffPermission, StaffInvitation, StaffMember, OperationSnapshot, RoomQrSnapshot, StaffRequestRow, StaffRequestDetail } from '@tellboss/contracts';

export const sessionCookie = 'tellboss_staff';
export type ApiResult<T> = { ok: true; value: T } | { ok: false; status: number; code: string };
export async function staffApi<T>(path: string, options: { method?: 'GET' | 'POST'; body?: unknown; authenticated?: boolean } = {}): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (options.authenticated !== false) {
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!token) return { ok: false, status: 401, code: 'SESSION_REQUIRED' };
    headers.Authorization = 'Bearer ' + token;
  }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  try {
    const response = await fetch(new URL('/staff/' + path, process.env.API_URL ?? 'http://127.0.0.1:3001'), {
      method: options.method ?? 'GET', headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    const json: unknown = await response.json();
    if (!response.ok) {
      const code = json && typeof json === 'object' && 'code' in json && typeof json.code === 'string'
        ? json.code : 'DATABASE_UNAVAILABLE';
      return { ok: false, status: response.status, code };
    }
    return { ok: true, value: json as T };
  } catch {
    return { ok: false, status: 503, code: 'DATABASE_UNAVAILABLE' };
  }
}
export const staffContext = () => staffApi<StaffContext>('session');
export const staffInvitations = (hotelId: string) => staffApi<StaffInvitation[]>('invitations?hotelId=' + encodeURIComponent(hotelId));

export const staffMemberships = (hotelId: string) => staffApi<StaffMember[]>('memberships?hotelId=' + encodeURIComponent(hotelId));

export const staffOperations = (hotelId: string) => staffApi<OperationSnapshot>('operations?hotelId=' + encodeURIComponent(hotelId));

export const staffRoomQr = (hotelId: string, roomId: string) => staffApi<RoomQrSnapshot>('rooms/' + encodeURIComponent(roomId) + '/qr?hotelId=' + encodeURIComponent(hotelId));

export const staffRequests = (hotelId: string) => staffApi<StaffRequestRow[]>('requests?hotelId=' + encodeURIComponent(hotelId));

export const staffRequestDetail = (hotelId: string, requestId: string) => staffApi<StaffRequestDetail>('requests/' + encodeURIComponent(requestId) + '?hotelId=' + encodeURIComponent(hotelId));

// A slow read must not render a previous hotel's data after a selection/role change.
export async function confirmStaffScope(hotelId: string, permission: StaffPermission) {
  const latest = await staffContext();
  if (!latest.ok && latest.status === 401) redirect('/staff/login');
  if (!latest.ok || latest.value.selected?.hotelId !== hotelId ||
      !latest.value.permissions.includes(permission)) redirect('/staff');
}
