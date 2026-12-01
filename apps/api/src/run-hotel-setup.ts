import { existsSync, writeFileSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { loadEnvFile } from 'node:process';
import { PrismaClient, Prisma } from '@prisma/client';
import { setupHotel } from './hotel-setup';

async function main() {
  if (existsSync('.env')) loadEnvFile('.env');
  const args = process.argv.slice(2).filter(x => x !== '--');
  const reissue = args.at(-1) === '--reissue';
  if (reissue) args.pop();
  if (args.length !== 5) throw new Error('Kullanım: pnpm hotel:setup -- KURULUM_ID OTEL_ADI YONETICI_EMAIL ISLETMECI_EMAIL MUTLAK_OZEL_DAVET_DOSYASI [--reissue]');
  const [key,name,adminEmail,operatorEmail,output] = args;
  const repo = realpathSync(resolve(__dirname,'../../..'));
  const absolute = resolve(output);
  if (absolute !== output || !existsSync(dirname(absolute))) throw new Error('Davet için mevcut, mutlak özel dizin kullanın.');
  const parent = realpathSync(dirname(absolute));
  if (parent === repo || parent.startsWith(repo+sep)) throw new Error('Davet dosyası repo dışında olmalı.');
  if (reissue && existsSync(absolute)) throw new Error('Yenileme için yeni dosya yolu seçin.');
  const prisma = new PrismaClient();
  try {
    const result = await setupHotel(prisma, { key,name,adminEmail,operatorEmail,reissue });
    if (result.token) {
      try { writeFileSync(absolute, JSON.stringify({ invitationToken: result.token, email: adminEmail },null,2)+'\n', {mode:0o600,flag:'wx'}); }
      catch { throw new Error('Kurulum kaydedildi; özel davet dosyası yazılamadı. Yeni dosya yoluyla --reissue kullanın.'); }
    }
    console.log(JSON.stringify({hotelId:result.hotelId, invitationId:result.invitationId, state:result.state, invitationFile:result.token?absolute:null}));
  } finally { await prisma.$disconnect(); }
}
main().catch(e=>{ console.error(e instanceof Prisma.PrismaClientKnownRequestError ? 'Veritabanı işlemi tamamlanamadı.' : e instanceof Error ? e.message : 'Kurulum başarısız.'); process.exitCode=1; });
