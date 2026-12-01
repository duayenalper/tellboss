import { PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { createHash } from 'node:crypto';
import { operationKey } from '../src/operation-routing';

if (existsSync('.env')) loadEnvFile('.env');
if (process.env.NODE_ENV === 'production' || ['staging', 'pilot'].includes(process.env.APP_ENV ?? '')) throw new Error('Sentetik seed bu ortamda kapalı.');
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
    // Stable demo identities; rerunning seed never overwrites edited names,
    // inactive states, or routing assignments.
    for (const hotelId of ['demo-hotel-a', 'demo-hotel-b']) {
      const roomKey = await operationKey(tx, '304');
      const roomId = hotelId + '-room-304';
      if (!await tx.room.findFirst({ where: { hotelId, OR: [{ id: roomId }, { codeKey: roomKey }] } })) {
        await tx.room.create({ data: { id: roomId, hotelId, code: '304', codeKey: roomKey } });
      }
      const departmentIds: Record<string, string> = {};
      for (const [key, name] of [['reception', 'Resepsiyon'], ['housekeeping', 'Kat hizmetleri'], ['technical', 'Teknik servis']]) {
        const nameKey = await operationKey(tx, name);
        // Same deterministic ID as the legacy department data migration.
        const id = 'dept-' + createHash('md5').update(hotelId + ':' + nameKey).digest('hex');
        let department = await tx.department.findFirst({ where: { hotelId, OR: [{ id }, { nameKey }] } });
        if (!department) {
          const isReception = key === 'reception' && !await tx.department.findFirst({ where: { hotelId, isReception: true } });
          department = await tx.department.create({ data: { id, hotelId, name, nameKey, isReception } });
        }
        departmentIds[key] = department.id;
      }
      for (const [key, name, department] of [['towel', 'Havlu isteği', 'housekeeping'], ['air-conditioning', 'Klima arızası', 'technical'], ['other', 'Diğer', '']]) {
        const nameKey = await operationKey(tx, name);
        const id = hotelId + '-category-' + key;
        if (!await tx.category.findFirst({ where: { hotelId, OR: [{ id }, { nameKey }] } })) {
          await tx.category.create({ data: { id, hotelId, name, nameKey, primaryDepartmentId: department ? departmentIds[department] : null } });
        }
      }
    }
  });
  console.log('Sentetik iki otel, üyelikleri ve operasyon tanımları hazır.');
}

seed().catch((error: unknown) => {
  console.error('Seed başarısız:', error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
