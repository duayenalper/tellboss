'use server';

import type { ReceptionRequestInput, ReceptionRequestReceipt } from '@tellboss/contracts';
import { staffApi } from '../../api';

export async function openReceptionRequest(form: FormData) {
  const hotelId = form.get('hotelId'), roomId = form.get('roomId'), categoryId = form.get('categoryId'), channel = form.get('channel');
  const language = form.get('language'), requestKey = form.get('requestKey'), note = form.get('note');
  if (typeof hotelId !== 'string' || typeof roomId !== 'string' || typeof categoryId !== 'string' || (channel !== 'PHONE' && channel !== 'IN_PERSON') ||
      (language !== 'tr' && language !== 'en') || typeof requestKey !== 'string' || typeof note !== 'string') return { ok: false as const, status: 400, code: 'INVALID_INPUT' };
  const body: ReceptionRequestInput = { hotelId, roomId, categoryId, channel, language, requestKey, note };
  return staffApi<ReceptionRequestReceipt>('reception/requests', { method: 'POST', body });
}
