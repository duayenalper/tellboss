import type { StaffRequestRow } from '@tellboss/contracts';

export const activeWork = (row: StaffRequestRow) => row.status === 'OPEN' || row.status === 'IN_PROGRESS' || row.status === 'WAITING';
export function exceededTargets(row: StaffRequestRow) {
  if (!activeWork(row)) return [];
  const result: string[] = [];
  if (row.timing.firstClaim.state !== 'FINISHED' && row.timing.firstClaim.result === 'EXCEEDED') result.push('İlk üstlenme');
  if (row.timing.resolution.state !== 'FINISHED' && row.timing.resolution.result === 'EXCEEDED') result.push('Çözüm');
  return result;
}
export function queueViews(rows: StaffRequestRow[], userId: string) {
  return {
    waiting: rows.filter((r) => r.status === 'OPEN' && r.responsibleUserId === null),
    mine: rows.filter((r) => activeWork(r) && r.responsibleUserId === userId),
    late: rows.filter((r) => exceededTargets(r).length > 0),
  };
}
export const channelLabel = { QR: 'Oda QR', TRACKING: 'Bağlı takip talebi', PHONE: 'Telefon', IN_PERSON: 'Yüz yüze' };
