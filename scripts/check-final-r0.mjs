import assert from 'node:assert/strict';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const pnpm = process.env.npm_execpath;
if (!pnpm || process.platform === 'win32') {
  console.error('R0-FINAL otomasyonu için repo kökünde pnpm ve POSIX ortamı (Linux/macOS/WSL) gerekli.');
  process.exit(2);
}
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
if (git('status', '--porcelain')) {
  console.error('R0-FINAL için önce doğrulanacak commit’i sabitleyin; çalışma ağacı temiz olmalı.');
  process.exit(2);
}
const sha = git('rev-parse', 'HEAD');
const project = 'tellboss-final-' + randomUUID().slice(0, 12);
const temporary = mkdtempSync(join(tmpdir(), 'tellboss-final-'));
const checkout = join(temporary, 'repo');
const env = {
  ...process.env,
  COMPOSE_PROJECT_NAME: project,
  POSTGRES_DB: 'tellboss', POSTGRES_USER: 'tellboss',
  POSTGRES_PASSWORD: 'tellboss_dev', POSTGRES_PORT: '5432',
  DATABASE_URL: 'postgresql://tellboss:tellboss_dev@127.0.0.1:5432/tellboss',
  API_PORT: '3001', API_URL: 'http://127.0.0.1:3001',
  LOCAL_DEMO_ENABLED: 'true', COMPOSE_PROGRESS: 'plain',
};
// Do not inherit Compose overrides, a non-development NODE_ENV or a PR diff base.
for (const key of ['COMPOSE_FILE', 'COMPOSE_ENV_FILES', 'COMPOSE_PROFILES', 'FAST_DIFF_BASE', 'NODE_ENV']) delete env[key];

function run(command, args, cwd = checkout) {
  console.log('[R0-FINAL] ' + command + ' ' + args.join(' '));
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.error || result.status !== 0) throw new Error('Komut başarısız: ' + command + ' ' + args.join(' '));
}
const runPnpm = (...args) => run(process.execPath, [pnpm, ...args]);

async function checkPort(port) {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', () => reject(new Error('R0-FINAL için yerel port boş olmalı: ' + port)));
    server.listen(port, '0.0.0.0', () => server.close(resolve));
  });
}

let dev;
let databaseAttempted = false;
async function get(path, base = 'http://127.0.0.1:3001') {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(5000), cache: 'no-store' });
  return { status: response.status, body: await response.text() };
}
async function ready(path, base) {
  for (let i = 0; i < 90; i++) {
    if (dev.exitCode !== null || dev.signalCode !== null) throw new Error('pnpm dev erken sonlandı.');
    try {
      const result = await get(path, base);
      if (result.status === 200) return result.body;
    } catch { /* startup wait */ }
    await delay(500);
  }
  throw new Error('Başlangıç zaman aşımı: ' + path);
}
async function stopDev() {
  if (!dev?.pid) return;
  // Only signal the process group that this disposable run created.
  const signal = (name) => {
    try { process.kill(-dev.pid, name); }
    catch (error) { if (error.code !== 'ESRCH') throw error; }
  };
  signal('SIGINT');
  for (let i = 0; i < 50; i++) {
    try { process.kill(-dev.pid, 0); }
    catch (error) { if (error.code === 'ESRCH') return; throw error; }
    await delay(100);
  }
  signal('SIGTERM');
  await delay(1000);
  signal('SIGKILL');
}

try {
  console.log('[R0-FINAL] Başlangıç commit’i: ' + sha + '; geçici Compose projesi: ' + project);
  for (const port of [3000, 3001, 5432]) await checkPort(port);
  run('git', ['clone', '--local', '--no-hardlinks', '--no-checkout', root, checkout], root);
  run('git', ['checkout', '--detach', sha]);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: checkout, encoding: 'utf8' }).trim(), '');
  runPnpm('install', '--frozen-lockfile', '--store-dir', join(temporary, 'store'));
  for (const [source, destination] of [
    ['.env.example', '.env'], ['apps/api/.env.example', 'apps/api/.env'],
    ['apps/web/.env.example', 'apps/web/.env.local'],
  ]) copyFileSync(join(checkout, source), join(checkout, destination));
  runPnpm('check:fast', '--', 'all');
  runPnpm('build');
  databaseAttempted = true;
  runPnpm('db:start');
  runPnpm('db:migrate');
  runPnpm('db:seed');
  runPnpm('db:seed');
  const count = execFileSync('docker', ['compose', 'exec', '-T', 'postgres', 'psql', '-U', 'tellboss', '-d', 'tellboss',
    '-tAc', 'SELECT (SELECT count(*) FROM "Hotel"), (SELECT count(*) FROM "User"), (SELECT count(*) FROM "Membership");'],
    { cwd: checkout, env, encoding: 'utf8' }).trim();
  assert.equal(count, '2|2|2', 'Seed iki otel, iki kullanıcı ve iki üyelik üretmeli; tekrarında çoğalmamalı.');

  dev = spawn(process.execPath, [pnpm, 'dev'], { cwd: checkout, env, stdio: 'inherit', detached: true });
  dev.on('error', (error) => console.error('pnpm dev başlatılamadı:', error.message));
  assert.deepEqual(JSON.parse(await ready('/health', 'http://127.0.0.1:3001')), { service: 'api', status: 'ok' });
  const spec = await get('/openapi.json');
  assert.equal(spec.status, 200);
  assert.deepEqual(JSON.parse(spec.body), JSON.parse(readFileSync(join(checkout, 'packages/contracts/openapi.json'), 'utf8')));
  const hotel = await get('/demo/hotels/demo-hotel-a');
  assert.equal(hotel.status, 200);
  assert.deepEqual(JSON.parse(hotel.body), { id: 'demo-hotel-a', name: 'Sentetik Otel A' });
  const denied = await get('/demo/hotels/demo-hotel-b');
  assert.equal(denied.status, 403);
  assert.deepEqual(JSON.parse(denied.body), { code: 'HOTEL_ACCESS_DENIED' });
  const home = await ready('/', 'http://127.0.0.1:3000');
  assert.match(home, /Sentetik Otel A/);
  assert.match(home, /\/demo\/guest/);
  assert.match(home, /\/demo\/shift/);
  for (const [path, marker] of [['/demo/guest', 'Oda 204'], ['/demo/shift', 'Vardiya kuyruğu']]) {
    const screen = await get(path, 'http://127.0.0.1:3000');
    assert.equal(screen.status, 200);
    assert.ok(screen.body.includes(marker), path + ' beklenen başlangıç içeriği yok.');
  }
  console.log('[R0-FINAL] Otomatik kontroller tamamlandı. HTTP 200 ekran erişim kanıtıdır; tarayıcı/cihaz gözlemi ve kabul kararı hâlâ gerekli.');
} catch (error) {
  console.error('[R0-FINAL] Otomatik kontrol başarısız:', error.message);
  process.exitCode = 1;
} finally {
  try {
    await stopDev();
    if (databaseAttempted) {
      // This project name and volume were created exclusively for this run.
      run('docker', ['compose', 'down', '--volumes']);
    }
    rmSync(temporary, { recursive: true, force: true });
  } catch (error) {
    console.error('[R0-FINAL] Geçici ortam temizliği başarısız:', error.message, temporary, project);
    process.exitCode = 1;
  }
}
