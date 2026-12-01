# Müşteri yönetimi ve ayrılış · R4.Y1.A2

## Yetki ve kayıt

Otel yöneticisi /staff → **Müşteri ve otel yönetimi** (/staff/hotel-management) üzerinden yalnız seçili aktif otelin paket etiketini, kapanış ve veri teslim durumunu, yöneticileri ve son işletim olaylarını görür. /staff/hotel-management API'si aynı mevcut otel yönetimi yetkisini denetler. Otel yöneticisinin platform çapında işlem yetkisi yoktur. Tellboss işletmecisi yetkili host shell'inde R4.Y1.A1 kurulumundaki denetim kimliği ile aşağıdaki işlemleri gerçekleştirir. E-posta yalnız denetim aktörünü (daha önce yönetici üyeliği bulunan mevcut kimlik; son otel kapanmış olsa da) belirler; gerçek yetki işletim shell erişimidir. Paket etiketi bilgi alanıdır; fiyat/ödeme ve hizmet hakları sonraki paketlere aittir.

Yönetici devri: mevcut yönetici davet ekranından HOTEL_ADMIN daveti oluşturur. Yeni kişi normal davet kabulüne girer ve aktif yönetici olur. Yönetim ekranında eski ve yeni yönetici ile gerekçe seçilir, devir tamamlanır. Kabul edilmemiş/pasif hedef reddedilir. Eski üyelik yalnız ilgili otelde pasifleştirilir; diğer otel üyelikleri ve geçmiş kimlik korunur. Normal üyelik kaldırma ekranı yönetici için devir yolunu kullanır. Davet/kabul/devir, kapanış isteği, veri hazırlama ve işletmeci işlemleri otel kimliği, aktör, UTC zaman, gerekçe ve sonuçla kaydedilir.

## İşletmeci akışı

Migration ve API build sonrası, doğru ortamda repo kökünden (örnekler sentetik):

```sh
pnpm hotel:manage -- status OTEL_ID operator@example.invalid
pnpm hotel:manage -- package OTEL_ID operator@example.invalid "Onaylı etiket" "pilot"
pnpm hotel:manage -- support OTEL_ID operator@example.invalid "Yetkili destek müdahalesi"
pnpm hotel:manage -- delivery OTEL_ID operator@example.invalid "Yönetici veri teslimini teyit etti"
pnpm hotel:manage -- close OTEL_ID operator@example.invalid "Onaylı erişim bitişi" /srv/tellboss-private/closure-ledger.jsonl
# Yalnız onaylanmış saklama takvimi varsa:
pnpm hotel:manage -- retention OTEL_ID operator@example.invalid "Onaylı saklama" 2027-01-01T00:00:00Z
```

Kapanış istek sahibi yönetici, yönetim ekranında gerekçe yazar; tekrar aynı isteği oluşturmaz. İstek erişimi kesmez. İstekten sonra otel kapsamlı mevcut R3 JSON dışa aktarımı kullanılır; anahtar, parola özeti ve oturumlar yoktur. Hazırlanan aktarım zamanı kaydedilir, indirme başarısızsa ekranda hata görünür. İndirmenin hazırlanması teslim alındı demek değildir: işletmeci yetkili alıcının teyidini aldıktan sonra delivery komutunu çalıştırır. Kapanış ancak istek ve teslim teyidi varsa yürürlüğe girer. Close aynı otelde tekrarlanırsa zaten kapalı döner. Başarılı kapanışta otel seçilemez; o oteli seçmiş aktif oturumlar iptal edilir, QR ve takip anahtarları kapanır, bekleyen davetler sona erer, bekleyen bildirimler iptal olur. Diğer otellerin üyelikleri ve ayrı oturumları korunur. Yetkili işletmeci status komutundan kapalı otelin tarihlerini ve denetim geçmişini görebilir. Kapalı otel yeniden açılmaz.

Kalıcı silme bu komutun işi değildir. Saklama süresi belirlenmediyse plannedDeletionAt null kalır. Retention yalnız onaylı plan tarihini kaydeder; otomatik silme çalıştırmaz. R3 gizlilik silme isteği ve yetkili süreç ayrı kalır.

## Yedek sonrası kapanış

Kapanış komutu DB kapanışını uygulamadan önce bağımsız, erişimi sınırlı closure-ledger JSONL dosyasına otel kimliği ve erişim bitişini yazıp fsync eder. Bu dosya aynı DB yedeğine bağlı olmamalı, güncel kopyası güvenli ayrı depoda saklanmalıdır. Hata halinde işlem tekrar kontrol edilir; belirsiz DB commit durumunda kayıt erişim açısından kapalı varsayılır. Kurtarma karantinasındaki eski yedek, son kapanışlardan habersiz olabilir. [Kurtarma yordamı](RECOVERY.md) ile izole geri yükle, yeni migration'ı uygula; en güncel bağımsız kapanış defterini yetkili kişi doğrulayarak `pnpm hotel:manage -- reconcile --reviewed /srv/tellboss-private/closure-ledger.jsonl` çalıştırır. Bu komut yalnız uzlaştırılmamış recovery fence bulunan DB'yi işler. Defter boşsa bile yetkili kişi gerçekten hiçbir kapanış olmadığını teyit eder. Uygulama uzlaştırılmamış recovery fence ile başlamaz. Eski sürüme kapalı otel DB'sinde dönülmez; eski kod kapanış bayrağını tanımaz. R3 silme defteri uzlaştırması ayrıca gereklidir.

**R4-FINAL:** Otel B'de yönetici daveti/kabul/devir → B kapsamlı dışa aktarım ve teslim teyidi → B kapanış → eski oturum/QR/takip ve bildirimlerin sona ermesi; eşzamanlı Otel A'nın 304 QR'ı ve personel kuyruğu çalışır. Gerçek saklama, hizmet hakkı, teslim alıcısı ve kapanış gerekçesi işletme/otel teyidi bekler.
