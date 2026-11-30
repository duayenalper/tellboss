import { spawnSync } from 'node:child_process';

function check(args, message) {
  const result = spawnSync('docker', args, { stdio: 'inherit' });
  if (result.error || result.status !== 0) {
    console.error(message);
    process.exit(result.status || 1);
  }
}

check(['info', '--format', '{{.ServerVersion}}'],
  'Docker çalışmıyor veya erişilemiyor. Docker Engine / Desktop başlatıp tekrar pnpm dev çalıştırın.');
check(['compose', 'version'],
  'Docker Compose v2 gerekli.');
check(['compose', 'up', '-d', '--wait', '--wait-timeout', '120', 'postgres'],
  'PostgreSQL başlatılamadı veya hazır olmadı. docker compose logs postgres ile kontrol edin.');
