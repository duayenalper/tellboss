import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { validateDeployment } from './deployment';
import { PrismaClient } from '@prisma/client';
import { AppModule } from './app.module';

async function bootstrap() {
  if (existsSync('.env')) loadEnvFile('.env');
  validateDeployment();
  const port = Number(process.env.API_PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('API_PORT geçerli bir port olmalıdır.');
  }
  const db=new PrismaClient();
  try { const fence=await db.recoveryFence.findUnique({where:{id:1}}); if(fence&&!fence.accessReconciledAt)throw new Error('Kurtarma kapanış defteri uzlaştırılmadı.'); } finally { await db.$disconnect(); }
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(port, process.env.API_HOST ?? '127.0.0.1');
}

bootstrap().catch((error: unknown) => {
  console.error('API başlatılamadı; ortam yapılandırmasını ve bağımlılıkları kontrol edin.');
  process.exitCode = 1;
});
