import { appendFileSync, existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { PrismaService } from './prisma.service';
import { deploymentIdentity, integerSetting } from './deployment';

if (existsSync('.env')) loadEnvFile('.env');
const identity = deploymentIdentity();
const owner = process.env.OPS_ALERT_OWNER;
const target = process.env.OPS_ALERT_TARGET;
const path = process.env.OPS_ALERT_FILE;
const types = {
  API_NOT_READY: 'API ve PostgreSQL hazır olma kontrolü ile migration durumunu incele.',
  WORKER_STALE: 'API işleyici günlüklerini ve son başarılı turu incele; gerekirse aynı sürümü yeniden başlat.',
  QUEUE_BACKLOG: 'Bekleyen olay ve teslim sayısını, işleyici kapasitesini ve tekrar denemeleri incele.',
  DELIVERY_FAILED: 'Kalıcı teslim hatalarını yetkili işletim kanalında incele; teslimi başarılı varsayma.',
  OPS_DB_UNAVAILABLE: 'İşletim denetiminin DB bağlantısını ve migration durumunu incele.',
} as const;
type Signal = keyof typeof types;

async function main() {
  if (!owner || !['stdout', 'file'].includes(target ?? '') || (target === 'file' && !path)) throw new Error('OPS_ALERT_OWNER / OPS_ALERT_TARGET / OPS_ALERT_FILE gerekli.');
  const stale = integerSetting('OPS_WORKER_STALE_SECONDS', 120);
  const limit = integerSetting('OPS_PENDING_LIMIT', 100, 1, 1000000);
  const age = integerSetting('OPS_PENDING_AGE_SECONDS', 300);
  let issues = 0;
  function emit(type: Signal, detail: Record<string, number | string> = {}) {
    issues++;
    const line = JSON.stringify({ ...identity, type, owner, target, at: new Date().toISOString(), firstAction: types[type], ...detail });
    if (target === 'file') appendFileSync(path!, line + '\n', { mode: 0o600 });
    else console.log(line);
  }
  try {
    const response = await fetch(new URL('/ready', process.env.OPS_API_URL ?? 'http://127.0.0.1:3001'), { signal: AbortSignal.timeout(5000), cache: 'no-store' });
    const data = await response.json();
    if (!response.ok || data.status !== 'ready' || data.environment !== identity.environment || data.release !== identity.release) emit('API_NOT_READY');
  } catch { emit('API_NOT_READY'); }
  const prisma = new PrismaService();
  try {
    const now = Date.now();
    const [heartbeats, pending, oldest, failed, events] = await Promise.all([
      prisma.workerHeartbeat.findMany(),
      prisma.notificationJob.count({ where: { state: 'PENDING' } }),
      prisma.notificationJob.findFirst({ where: { state: 'PENDING' }, orderBy: { createdAt: 'asc' }, select: { createdAt: true } }),
      prisma.notificationJob.count({ where: { state: 'FAILED' } }),
      prisma.requestEvent.count({ where: { type: { in: ['OPENED', 'ROUTED', 'REASSIGNED', 'DISPUTED'] }, notificationJob: null } }),
    ]);
    for (const worker of ['notifications', 'auto-close']) {
      const row = heartbeats.find((h) => h.name === worker);
      if (!row || row.release !== identity.release || now - row.lastSuccessAt.getTime() > stale * 1000) emit('WORKER_STALE', { worker });
    }
    if (pending + events >= limit || (oldest && now - oldest.createdAt.getTime() > age * 1000)) emit('QUEUE_BACKLOG', { pending, unmaterialized: events });
    if (failed) emit('DELIVERY_FAILED', { count: failed });
  } catch { emit('OPS_DB_UNAVAILABLE'); } finally { await prisma.$disconnect(); }
  if (!issues) console.log(JSON.stringify({ ...identity, status: 'ok' }));
  else process.exitCode = 1;
}
main().catch(() => { console.error('İşletim denetimi veya uyarı teslimi başarısız; yapılandırmayı kontrol edin.'); process.exitCode = 1; });
