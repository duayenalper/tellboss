'use server';

import type { NotificationPolicy, NotificationPolicyInput } from '@tellboss/contracts';
import { staffApi } from '../api';

export async function saveNotificationPolicy(form: FormData) {
  const hotelId = form.get('hotelId'), minutes = form.get('minutes');
  if (typeof hotelId !== 'string' || typeof minutes !== 'string' || (minutes !== '' && !/^\d+$/.test(minutes))) return { ok: false as const };
  const body: NotificationPolicyInput = { hotelId, escalationDelayMinutes: minutes === '' ? null : Number(minutes) };
  return staffApi<NotificationPolicy>('notification-policy', { method: 'POST', body });
}
