import type { StaffContext, StaffPermission } from '@tellboss/contracts';

type SettingLink = { label: string; href: string; permission: StaffPermission };
type SettingSection = { title: string; description: string; links: SettingLink[] };

const sections: SettingSection[] = [
  { title: 'Kurulum özeti', description: 'Otelinizin mevcut operasyon tanımlarını inceleyin.', links: [
    { label: 'Kurulum ve operasyon tanımları', href: '/staff/operations', permission: 'operations.manage' },
  ] },
  { title: 'Odalar ve QR', description: 'Oda ekleyin, mevcut kartı açın veya oda listesini aktarın.', links: [
    { label: 'Odalar ve QR kartları', href: '/staff/operations#rooms-heading', permission: 'operations.manage' },
    { label: 'Oda ve departman aktarımı', href: '/staff/operations/import', permission: 'operations.manage' },
  ] },
  { title: 'Ekip ve vardiyalar', description: 'Departmanları ve ekip üyelerini yönetin; açık işlerin vardiya takibini kullanın.', links: [
    { label: 'Departmanlar', href: '/staff/operations#departments-heading', permission: 'operations.manage' },
    { label: 'Personel davetlerini yönet', href: '/staff/invitations', permission: 'invitations.read' },
    { label: 'Personel üyeliklerini yönet', href: '/staff/memberships', permission: 'memberships.read' },
    { label: 'Vardiya saatleri ve devir muhatapları', href: '/staff/operations#shift-policy', permission: 'operations.manage' },
    { label: 'Vardiya ve açık iş görünümü', href: '/staff/manager', permission: 'reports.read' },
  ] },
  { title: 'Talep kuralları', description: 'Kategori eşlemeleri, hedef süre, saat dilimi, gecikme ve kapanış kuralları.', links: [
    { label: 'Hizmet kategorileri', href: '/staff/operations#categories-heading', permission: 'operations.manage' },
    { label: 'Gecikme ve bildirim kademeleri', href: '/staff/operations#delay-policy', permission: 'operations.manage' },
    { label: 'İtiraz ve otomatik kapanış', href: '/staff/operations#closure-policy', permission: 'operations.manage' },
    { label: 'Süre ve kapanış ayarları', href: '/staff/operations#request-rules', permission: 'operations.manage' },
  ] },
  { title: 'Abonelik, veri ve destek', description: 'Hizmet durumunu, veri işlemlerini ve destek kayıtlarını görün.', links: [
    { label: 'Teklif ve abonelik', href: '/staff/hotel-management#offers', permission: 'operations.manage' },
    { label: 'Ödeme, yenileme ve iptal', href: '/staff/hotel-management#subscription', permission: 'operations.manage' },
    { label: 'Yönetici devri', href: '/staff/hotel-management#admin-transfer', permission: 'operations.manage' },
    { label: 'Veri teslimi ve otel kapanışı', href: '/staff/hotel-management#data-and-closure', permission: 'operations.manage' },
    { label: 'Veri ve gizlilik', href: '/staff/privacy', permission: 'export.read' },
    { label: 'Otel irtibatları ve pilot kapsamı', href: '/staff/settings/pilot', permission: 'operations.manage' },
    { label: 'Destek ve müdahale kayıtları', href: '/staff/hotel-management/support', permission: 'operations.manage' },
  ] },
];

export function settingsSections(context: StaffContext): SettingSection[] {
  if (!context.selected || context.accessLost) return [];
  return sections.map(section => ({
    ...section,
    links: section.links.filter(link => context.permissions.includes(link.permission)),
  })).filter(section => section.links.length > 0);
}
