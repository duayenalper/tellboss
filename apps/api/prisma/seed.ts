import { PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

if (existsSync('.env')) loadEnvFile('.env');
const prisma = new PrismaClient();

async function seed() {
  await prisma.$transaction(async (tx) => {
    for (const [id, name] of [
      ['demo-hotel-a', 'Sentetik Otel A'],
      ['demo-hotel-b', 'Sentetik Otel B'],
    ]) {
      await tx.hotel.upsert({ where: { id }, create: { id, name }, update: {} });
    }
    for (const [id, displayName] of [
      ['demo-user-a', 'Sentetik Kullanıcı A'],
      ['demo-user-b', 'Sentetik Kullanıcı B'],
    ]) {
      await tx.user.upsert({ where: { id }, create: { id, displayName }, update: {} });
    }
    for (const [userId, hotelId] of [
      ['demo-user-a', 'demo-hotel-a'],
      ['demo-user-b', 'demo-hotel-b'],
    ]) {
      await tx.membership.upsert({
        where: { userId_hotelId: { userId, hotelId } },
        create: { userId, hotelId, role: 'RECEPTION', active: true },
        update: {},
      });
    }
  });
  console.log('Sentetik iki otel ve üyelikleri hazır.');
}

seed().catch((error: unknown) => {
  console.error('Seed başarısız:', error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
