'use server';

import type { NotificationSnapshot, StaffSuccess } from '@tellboss/contracts';
import { staffApi } from '../api';

export async function readNotifications(hotelId: string) {
  return staffApi<NotificationSnapshot>('notifications?hotelId=' + encodeURIComponent(hotelId));
}
export async function markNotificationRead(hotelId: string, id: string) {
  return staffApi<StaffSuccess>('notifications/' + encodeURIComponent(id) + '/read', { method: 'POST', body: { hotelId } });
}
