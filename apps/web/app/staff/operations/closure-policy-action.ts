'use server';

import type { HotelClosurePolicy, HotelClosurePolicyInput } from '@tellboss/contracts';
import { staffApi } from '../api';

export async function saveClosurePolicy(form: FormData) {
  const hotelId = form.get('hotelId'), minutes = form.get('minutes');
  if (typeof hotelId !== 'string' || typeof minutes !== 'string' || (minutes !== '' && !/^\d+$/.test(minutes))) return { ok: false as const };
  const body: HotelClosurePolicyInput = { hotelId, objectionWindowMinutes: minutes === '' ? null : Number(minutes), autoCloseEnabled: form.get('auto') === 'on' };
  return staffApi<HotelClosurePolicy>('closure-policy', { method: 'POST', body });
}
