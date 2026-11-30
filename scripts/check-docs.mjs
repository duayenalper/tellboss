import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve, relative } from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const requestedBase = process.env.FAST_DIFF_BASE || 'HEAD';
// Prisma migrate diff emits a final blank line; retain the applied migration
// checksum, while checking every other whitespace rule as usual.
const migrations = 'apps/api/prisma/migrations/**/migration.sql';
try {
  const base = git('rev-parse', '--verify', '--end-of-options', requestedBase + '^{commit}').trim();
  execFileSync('git', ['diff', '--check', base, '--', '.', ':!' + migrations], { stdio: 'inherit' });
  execFileSync('git', ['-c', 'core.whitespace=-blank-at-eof', 'diff', '--check', base, '--', migrations], { stdio: 'inherit' });
} catch (error) {
  console.error('Git farkı kontrol edilemedi (taban: ' + requestedBase + ').');
  process.exit(error.status || 1);
}

const root = process.cwd();
const files = [...new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md').split('\0').filter(Boolean))];
const failures = [];
const slug = (heading) => heading.trim().toLowerCase()
  .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

for (const file of files) {
  if (!existsSync(file)) continue;
  // Only inline Markdown links; ignore fenced code blocks and external URLs.
  const source = readFileSync(file, 'utf8').replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```\s*$/gm, '');
  for (const match of source.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const link = match[1];
    if (/^[a-z][a-z\d+.-]*:/i.test(link) || link.startsWith('//')) continue;
    const [path, fragment] = link.split('#');
    let target;
    try { target = path ? resolve(dirname(file), decodeURIComponent(path)) : resolve(file); }
    catch { failures.push(file + ': geçersiz bağlantı ' + link); continue; }
    const rel = relative(root, target);
    if (rel.startsWith('..') || !existsSync(target)) {
      failures.push(file + ': bulunamadı ' + link);
      continue;
    }
    if (fragment && statSync(target).isFile() && extname(target) === '.md') {
      const headings = [...readFileSync(target, 'utf8').matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1]));
      if (!headings.includes(decodeURIComponent(fragment))) failures.push(file + ': başlık bulunamadı ' + link);
    }
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('Git farkı ve ' + files.length + ' Markdown dosyasının yerel bağlantıları kontrol edildi.');
