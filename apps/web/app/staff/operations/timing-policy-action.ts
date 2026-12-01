'use server';

import type { HotelTimingSettings, HotelTimingInput } from '@tellboss/contracts';
import { staffApi } from '../api';

export async function saveTimingPolicy(form: FormData) {
  const hotelId = form.get('hotelId'), timeZone = form.get('timeZone'), categoryId = form.get('categoryId'), priority = form.get('priority');
  const claim = form.get('claimTargetMinutes'), resolution = form.get('resolutionTargetMinutes');
  if (typeof hotelId !== 'string') return { ok: false as const };
  let body: HotelTimingInput;
  if (typeof timeZone === 'string') body = { hotelId, timeZone };
  else {
    if (typeof categoryId !== 'string' || (priority !== 'NORMAL' && priority !== 'HIGH') ||
      typeof claim !== 'string' || typeof resolution !== 'string' || (claim !== '' && !/^\d+$/.test(claim)) || (resolution !== '' && !/^\d+$/.test(resolution))) return { ok: false as const };
    body = { hotelId, categoryId, priority, claimTargetMinutes: claim === '' ? null : Number(claim),
      resolutionTargetMinutes: resolution === '' ? null : Number(resolution), excludeWaiting: form.get('excludeWaiting') === 'on' };
  }
  return staffApi<HotelTimingSettings>('timing-policy', { method: 'POST', body });
}
