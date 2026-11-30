import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const scopes = ['docs', 'web', 'api', 'contracts', 'schema'];
const requested = process.argv.slice(2).filter((arg) => arg !== '--');
if (!requested.length || requested.some((arg) => arg !== 'all' && !scopes.includes(arg))) {
  console.error('Geçersiz veya eksik FAST kapsamı: ' + (requested.join(', ') || '(boş)'));
  console.error('Kullanım: pnpm check:fast -- <docs|web|api|contracts|schema|all> [diğer kapsamlar]');
  process.exit(2);
}
const selected = new Set(requested.includes('all') ? scopes : requested);
const checks = new Map();
const add = (name, args, env) => checks.set(name, { args, env });
const pnpm = process.env.npm_execpath;
if (!pnpm) {
  console.error('FAST komutunu repo kökünden pnpm ile çağırın.');
  process.exit(2);
}
function packageCheck(name) {
  add(name + ':typecheck', ['--filter', '@tellboss/' + name, 'typecheck']);
}
const needsApi = selected.has('api') || selected.has('contracts') || selected.has('schema');
if (selected.has('docs')) add('docs', ['check:docs']);
if (selected.has('schema')) {
  const env = { ...process.env };
  // Prisma doğrulaması bir URI ister, PostgreSQL bağlantısı kurmaz.
  if (!env.DATABASE_URL && !existsSync('apps/api/.env')) {
    env.DATABASE_URL = 'postgresql://check:check@127.0.0.1:5432/check';
  }
  add('db:validate', ['db:validate'], env);
}
if (selected.has('contracts')) {
  add('contracts:check', ['contracts:check']);
  packageCheck('contracts');
}
if (needsApi) {
  add('db:generate', ['db:generate']);
  packageCheck('api');
}
if (selected.has('web') || selected.has('contracts')) packageCheck('web');

for (const [name, { args, env }] of checks) {
  console.log('\n[FAST] ' + name);
  const result = spawnSync(process.execPath, [pnpm, ...args], { stdio: 'inherit', env });
  if (result.error || result.status !== 0) {
    console.error('[FAST] Başarısız kontrol: ' + name + (result.error ? ' — ' + result.error.message : ''));
    process.exit(result.status || 1);
  }
}
console.log('\n[FAST] Tamamlandı: ' + [...selected].join(', ') + '. Migration veya seed çalıştırılmadı.');
