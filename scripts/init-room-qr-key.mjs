import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const path = 'apps/api/.env';
if (!existsSync(path)) {
  console.error('Önce apps/api/.env.example dosyasından yerel .env oluşturun.');
  process.exit(1);
}
const source = readFileSync(path, 'utf8');
const parsed = parseEnv(source);
if (parsed.NODE_ENV !== 'development' || parsed.LOCAL_DEMO_ENABLED !== 'true' || process.env.NODE_ENV === 'production') {
  console.error('Bu komut yalnız yerel geliştirme anahtarı oluşturmak içindir.');
  process.exit(1);
}
const current = process.env.ROOM_QR_ENCRYPTION_KEY || parsed.ROOM_QR_ENCRYPTION_KEY;
if (current) {
  if (!/^[a-fA-F0-9]{64}$/.test(current)) {
    console.error('Mevcut ROOM_QR_ENCRYPTION_KEY geçersiz; otomatik değiştirilmedi.');
    process.exit(1);
  }
  console.log('QR şifreleme anahtarı zaten yapılandırılmış; korundu.');
} else {
  const line = 'ROOM_QR_ENCRYPTION_KEY=' + randomBytes(32).toString('hex');
  const next = /^ROOM_QR_ENCRYPTION_KEY\s*=.*$/m.test(source)
    ? source.replace(/^ROOM_QR_ENCRYPTION_KEY\s*=.*$/m, line)
    : source.trimEnd() + '\n' + line + '\n';
  writeFileSync(path, next, { mode: 0o600 });
  console.log('Yerel QR şifreleme anahtarı oluşturuldu (değer gösterilmedi).');
}
