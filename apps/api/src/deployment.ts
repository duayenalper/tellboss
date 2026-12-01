export function integerSetting(name: string, fallback: number, min = 1, max = 86400): number {
  const raw = process.env[name];
  const value = raw === undefined ? fallback : Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(name + ' geçersiz.');
  return value;
}

export function deploymentIdentity() {
  return { environment: process.env.APP_ENV ?? 'development', release: process.env.RELEASE_SHA ?? 'local' };
}

export function validateDeployment() {
  if (process.env.NODE_ENV !== 'production') return;
  const { environment, release } = deploymentIdentity();
  if (!['staging', 'pilot'].includes(environment) || !/^[a-f0-9]{40}$/.test(release)) throw new Error('APP_ENV / RELEASE_SHA geçersiz.');
  if (process.env.BUILT_RELEASE_SHA && release !== process.env.BUILT_RELEASE_SHA) throw new Error('Sürüm kimliği imaj ile uyuşmuyor.');
  if (process.env.LOCAL_DEMO_ENABLED !== 'false') throw new Error('LOCAL_DEMO_ENABLED false olmalı.');
  if (!/^[a-f0-9]{64}$/i.test(process.env.ROOM_QR_ENCRYPTION_KEY ?? '')) throw new Error('ROOM_QR_ENCRYPTION_KEY gerekli.');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL gerekli.');
  let origin: URL;
  try { origin = new URL(process.env.GUEST_WEB_ORIGIN ?? ''); } catch { throw new Error('GUEST_WEB_ORIGIN geçersiz.'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) throw new Error('GUEST_WEB_ORIGIN HTTPS kök adresi olmalı.');
  integerSetting('WORKER_INTERVAL_SECONDS', 30);
  integerSetting('STAFF_SESSION_HOURS', 8, 1, 168);
}
