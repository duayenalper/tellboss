import { PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { hashPassword, validPassword } from '../src/staff-credentials';

if (existsSync('.env')) loadEnvFile('.env');
const email = 'local-admin@example.invalid';
const id = 'local-staff-admin';

async function bootstrap() {
  const url = new URL(process.env.DATABASE_URL ?? '');
  if (['staging', 'pilot'].includes(process.env.APP_ENV ?? '') || process.env.NODE_ENV !== 'development' || process.env.LOCAL_DEMO_ENABLED !== 'true' ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('Yalnız etkin yerel geliştirme veritabanında çalışır.');
  }
  const password = process.env.STAFF_BOOTSTRAP_PASSWORD;
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction(async (tx) => {
      const hotels = await tx.hotel.findMany({ where: { id: { in: ['demo-hotel-a', 'demo-hotel-b'] } }, select: { id: true } });
      if (hotels.length !== 2) throw new Error('Önce pnpm db:seed çalıştırın.');
      const existing = await tx.user.findUnique({ where: { id } });
      if (existing) {
        if (existing.email !== email || !existing.passwordHash) throw new Error('Yerel yönetici kimliği çakışıyor.');
      } else {
        if (!validPassword(password)) throw new Error('STAFF_BOOTSTRAP_PASSWORD 12–128 karakter olmalı.');
        await tx.user.create({ data: { id, email, displayName: 'Yerel personel yöneticisi', passwordHash: await hashPassword(password) } });
      }
      for (const hotel of hotels) {
        await tx.membership.upsert({
          where: { userId_hotelId: { userId: id, hotelId: hotel.id } },
          create: { userId: id, hotelId: hotel.id, role: 'HOTEL_ADMIN' },
          update: {},
        });
      }
    });
    console.log('Yerel yönetici hazır: ' + email + ' (iki sentetik otel). Var olan parola ve üyelikler değiştirilmedi.');
  } finally { await prisma.$disconnect(); }
}
bootstrap().catch(() => {
  // Never print a connection string, password or Prisma input.
  console.error('Yerel yönetici oluşturulamadı. Yerel ortamı, migration/seed ve parola koşulunu kontrol edin.');
  process.exitCode = 1;
});
