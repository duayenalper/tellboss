import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { PrismaService } from './prisma.service';
import { NotificationWorker } from './notification-worker';

async function main() {
  if (existsSync('.env')) loadEnvFile('.env');
  const prisma = new PrismaService();
  try {
    await new NotificationWorker(prisma).runOnce();
    console.log('Bildirim işleyici turu tamamlandı.');
  } finally { await prisma.$disconnect(); }
}
main().catch(() => { console.error('Bildirim işleyici turu başarısız; bekleyen teslimler korunur.'); process.exitCode = 1; });
