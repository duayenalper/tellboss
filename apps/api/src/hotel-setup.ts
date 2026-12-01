import { Prisma, PrismaClient } from '@prisma/client';
import { operationKey } from './operation-routing';
import { normalizedEmail, newToken, tokenHash } from './staff-credentials';

type SetupInput = { key: string; name: string; adminEmail: string; operatorEmail: string; reissue: boolean };
const expiry = () => new Date(Date.now() + 48 * 3600000);

export async function setupHotel(prisma: PrismaClient, input: SetupInput) {
  const adminEmail = normalizedEmail(input.adminEmail), operatorEmail = normalizedEmail(input.operatorEmail);
  const name = input.name.trim();
  if (!/^[a-z0-9][a-z0-9-]{2,79}$/.test(input.key) || !name || name.length > 100 || !adminEmail || !operatorEmail || adminEmail === operatorEmail) throw new Error('Kurulum girdileri geçersiz; ilk yönetici ve işletmeci ayrı olmalı.');
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.$transaction(async db => {
        // This is an operator-only DB command, not an HTTP permission granted to a hotel administrator.
        const operator = await db.user.findFirst({ where: { email: operatorEmail, passwordHash: { not: null }, memberships: { some: { active: true, role: 'HOTEL_ADMIN', hotel: { accessEndedAt: null } } } }, select: { id: true } });
        if (!operator) throw new Error('İşletmeci için mevcut aktif yönetici denetim kimliği gerekiyor.');
        const existing = await db.hotelSetup.findUnique({ where: { id: input.key }, include: { invitation: true, hotel: {select:{accessEndedAt:true}} } });
        if (existing) {
          if(existing.hotel.accessEndedAt)throw new Error('Kapanmış otel yeniden açılamaz.');
          if (existing.requestedName !== name || existing.adminEmail !== adminEmail) throw new Error('Kurulum anahtarı başka girdilere bağlı.');
          if (existing.invitation.acceptedAt) return { hotelId: existing.hotelId, invitationId: existing.invitationId, state: 'ADMIN_ACCEPTED', token: null };
          if (!input.reissue) return { hotelId: existing.hotelId, invitationId: existing.invitationId, state: existing.invitation.expiresAt <= new Date() ? 'INVITE_EXPIRED' : 'INVITE_PENDING', token: null };
          const token = newToken();
          await db.staffInvitation.update({ where: { id: existing.invitationId }, data: { tokenHash: tokenHash(token), expiresAt: expiry() } });
          return { hotelId: existing.hotelId, invitationId: existing.invitationId, state: 'INVITE_PENDING', token };
        }
        if (input.reissue) throw new Error('Yenilenecek kurulum bulunamadı.');
        // Initial records in one transaction: a failure cannot leave a partially created hotel.
        const hotel = await db.hotel.create({ data: { name }, select: { id: true } });
        const hotelId = hotel.id;
        const dept: Record<string,string> = {};
        for (const [key,label] of [['reception','Resepsiyon'],['housekeeping','Kat hizmetleri'],['technical','Teknik servis']]) {
          dept[key] = (await db.department.create({ data: { hotelId, name: label, nameKey: await operationKey(db,label), isReception: key === 'reception' } })).id;
        }
        for (const [label,target] of [['Havlu isteği','housekeeping'],['Klima arızası','technical'],['Diğer','']]) {
          await db.category.create({ data: { hotelId, name: label, nameKey: await operationKey(db,label), primaryDepartmentId: target ? dept[target] : null } });
        }
        const token = newToken();
        const invitation = await db.staffInvitation.create({ data: { hotelId, email: adminEmail, role: 'HOTEL_ADMIN', createdById: operator.id, tokenHash: tokenHash(token), expiresAt: expiry() }, select: { id: true } });
        await db.hotelSetup.create({ data: { id: input.key, hotelId, invitationId: invitation.id, requestedName: name, adminEmail, operatorUserId: operator.id } });
        return { hotelId, invitationId: invitation.id, state: 'INVITE_PENDING', token };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 10000 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2034','P2002'].includes(error.code) && attempt < 2) continue;
      throw error;
    }
  }
  throw new Error('Kurulum tamamlanamadı; aynı anahtarla tekrar deneyin.');
}
