import type { StaffRole } from '@tellboss/contracts';

export const roleLabels: Record<StaffRole, string> = {
  HOTEL_ADMIN: 'Otel yöneticisi', SHIFT_SUPERVISOR: 'Vardiya sorumlusu',
  RECEPTION: 'Resepsiyon', DEPARTMENT_STAFF: 'Departman personeli',
};
const messages: Record<string, string> = {
  INVALID_INPUT: 'Alanları kontrol edin. Parola en az 12, en fazla 128 karakter olmalı; yeni hesapta ad zorunludur.',
  INVALID_CREDENTIALS: 'Hesap veya parola doğru değil. Mevcut hesabınız varsa onun parolasını kullanın.',
  SESSION_REQUIRED: 'Oturum sona erdi. Yeniden giriş yapın.',
  HOTEL_ACCESS_DENIED: 'Bu otelde aktif üyeliğiniz yok.',
  HOTEL_NOT_SELECTED: 'Önce otel seçin.',
  ADMIN_REQUIRED: 'Bu otelde yönetici yetkisi gerekiyor.',
  INVITE_EXISTS: 'Bu adres için davet zaten var. Davet listesinden yenileyin.',
  INVITE_INVALID: 'Davet bağlantısı geçerli değil veya e-posta eşleşmiyor. Yöneticiden yeni bağlantı isteyin.',
  INVITE_EXPIRED: 'Davetin süresi doldu. Yöneticiden daveti yenilemesini isteyin.',
  INVITE_USED: 'Bu davet daha önce kullanılmış. Mevcut hesabınızla giriş yapın.',
  MEMBERSHIP_NOT_FOUND: 'Bu oteldeki personel üyeliği bulunamadı.',
  SELF_DEACTIVATION: 'Kendi yönetici üyeliğinizi pasifleştiremezsiniz.',
  MEMBERSHIP_EXISTS: 'Bu hesap zaten otelde kayıtlı. Yöneticinizle görüşün.',
  ROOM_CODE_EXISTS: 'Bu otelde bu oda kodu zaten kayıtlı. Oda kodunu değiştirin.',
  DEPARTMENT_NAME_EXISTS: 'Bu otelde bu departman adı zaten kayıtlı. Departman adını değiştirin.',
  CATEGORY_NAME_EXISTS: 'Bu otelde bu kategori adı zaten kayıtlı. Kategori adını değiştirin.',
  DEPARTMENT_INVALID: 'Seçilen departman bu otelde etkin ve geçerli değil. Departmanı yeniden seçin.',
  OPERATION_CONFLICT: 'Bu otelin ayarları değişti. Sayfayı yenileyip güncel kaydı kontrol edin; değişikliğiniz kaydedilmedi.',
  OPERATION_NOT_FOUND: 'Bu otelde operasyon kaydı bulunamadı.',
  ROOM_INACTIVE: 'Oda pasif. QR oluşturmak için önce odayı etkinleştirin.',
  QR_NOT_ACTIVE: 'Aktif kart bulunamadı. Yeni kart oluşturun.',
  QR_CONFIG_REQUIRED: 'QR şifreleme anahtarı yapılandırılmadı. Yönetici kurulum adımlarını kontrol edin.',
  DATABASE_UNAVAILABLE: 'İşlem şu anda gerçekleştirilemedi. Bağlantınızı kontrol edip yeniden deneyin.',
};
export const errorMessage = (code: string) => messages[code] ?? messages.DATABASE_UNAVAILABLE;
export type ActionState = { message?: string; link?: string; accepted?: boolean; acceptanceHotelId?: string; acceptanceAdmin?: boolean; deactivated?: boolean; saved?: boolean; qrMessage?: string };
