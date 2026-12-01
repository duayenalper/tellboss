# R4 satışa açılacak sürüm · İşletim kaydı

**Durum:** teknik aday; canlı yayın ve ticari kabul değildir. R3-FINAL DIŞ KANIT BEKLİYOR. Fiziksel telefon/basılı QR, gerçek otel/vardiya, dış uyarı alıcısı ve yönetici kararı bekler. R4-FINAL bu adımda başlatılmaz.

| Alan | Referans |
|---|---|
| Dağıtılacak kod (tam SHA) | `57ce6e259e3726323c7c16a8d0d317c1e5713ce3` |
| Önceki uyumlu aday (tam SHA) | `1c4ffe6f13b6bc953bc5165f3beb0b49cd683197` |
| İmaj kimliği | `tellboss:<tam SHA>` (web/API/ops aynı imaj) |
| Ortam | Ayrı staging/pilot Compose projesi, DB, volume, sırlar; PostgreSQL 17 |

Önceki aday R4.Y2.A2'yi içerir. Yeni aday ayrıca destek politikası, müdahale/teyit ve ürün işini içerir. Önceki sürümde bu yeni destek ekranı/komutları yoktur.

## Migration sırası

Prisma migration geçmişi sırayla uygulanır; tamamlananlar tekrar uygulanmaz. Temiz DB için 23 migration:

- `20261130000100_initial_membership`, `20261201000100_staff_identity`, `20261201000200_operations`, `20261201000300_room_qr`, `20261201000400_request_opening`, `20261201000500_request_tracking`
- `20261201000600_request_claim`, `20261201000601_request_claim_fields`, `20261201000700_request_resolve`, `20261201000701_request_resolve_fields`, `20261201000800_request_handover`, `20261201000900_request_lifecycle`, `20261201001000_request_timing`
- `20261201001100_notifications`, `20261201001200_reception_opening`, `20261201001300_manager_snapshot`, `20261201001400_worker_heartbeat`, `20261201001500_recovery_privacy`
- `20261201001600_hotel_setup`, `20261201001700_hotel_lifecycle`, `20261201001800_commercial_offer`, `20261201001900_manual_billing`, `20261201002000_support_operations`

Önceki referanstan yükseltme yalnız son migration'ı ekler: üç yeni destek vaka/olay/iş tablosu ve destek politikası tablosu (toplam dört), otel FK'leri ve tekillikler. Mevcut tablo/sütun silinmez, geri sarılmaz. Eski kod bu yeni tabloları kullanmaz; normal DB üzerinde önceki uygulama imajına dönüş mümkündür. Destek işlevleri dönüş süresince erişilemez, DB'de kalan destek verisi silinmez. Daha eski sürümlere otomatik dönüş varsayılmaz (özellikle kapanış/kurtarma fence'ini tanımayan kod yasak).

## Dağıtım ve durma noktaları

[Dağıtım sözleşmesi](DEPLOYMENT.md) ve [kurtarma](RECOVERY.md) komutları kullanılır. Gerçek ortamda önce yetki/işletme onayı ve bakım penceresi alınır. Repo kökünden istenen temiz checkout'ta; özel ortam dosyasında gerçek URL/DB/anahtarlar ve tam SHA, ayrı proje adı:

```sh
dc() { docker compose -f compose.deploy.yaml --env-file deploy/staging/.env -p tellboss-staging "$@"; }
export RELEASE_SHA=57ce6e259e3726323c7c16a8d0d317c1e5713ce3
dc config --quiet
dc build api
dc up -d --wait postgres
dc stop web api ops
scripts/recovery.sh backup deploy/staging/.env tellboss-staging /srv/tellboss-private/backups
# Seçilen dump ve manifestin zamanını kaydet; sha256sum -c DUMP.sha256.
dc run --rm --no-deps migrate
# Migration başarıyla tamamlandıktan sonra, disk alanı kısıtlıysa:
# dc up -d --no-build --no-deps --wait api
# dc up -d --no-build --no-deps --wait web ops
# Normal başlangıç:
dc up -d --wait --no-build
dc ps
curl -fsS http://127.0.0.1:3100/version
dc exec api node -e "fetch('http://localhost:3001/ready').then(async r=>{console.log(await r.json());process.exit(r.ok?0:1)})"
dc exec ops pnpm ops:check
```

İmaj build hatasında mevcut sürümü durdurma. Yedek doğrulanmazsa migration'a geçme. Migration hatası/yarım migration varsa uygulama başlatma; DB durumunu ve migration geçmişini incele, otomatik reset/downgrade yapma. Aday hazır değilse, /version veya /ready ortam/tam SHA eşleşmezse veya ops uyarısı çözülemezse trafiği açma, yetkili sorumluya yükselt. Bir önceki imaj önceden hazır ve saklı olmalı; kurumsal CA gerekiyorsa DEPLOYMENT'taki güvenli build secret komutunu kullan.

Yalnız migration tamamlandıysa ve uyumluluk kanıtlandıysa uygulama geri dönüşü:

```sh
dc stop web api ops
export RELEASE_SHA=1c4ffe6f13b6bc953bc5165f3beb0b49cd683197
dc up -d --no-build --no-deps --wait api
dc up -d --no-build --no-deps --wait web ops
curl -fsS http://127.0.0.1:3100/version
dc exec api node -e "fetch('http://localhost:3001/ready').then(async r=>{console.log(await r.json());process.exit(r.ok?0:1)})"
dc exec ops pnpm ops:check
```

Bu geri dönüş yalnız uygulamadır; aynı DB ve volume korunur. Süreçlerden biri başlamazsa yayına verme. Şema hasarı veya uyumsuzluk nedeniyle DB restore zorunluysa dağıtım öncesi doğrulanmış dump ve manifest esas alınır. Yalnız izole karantinaya restore, migration ve güncel silme/kapanış defterlerini [uzlaştırma](HOTEL-OFFBOARDING.md) sonrası yetkili değerlendirme; canlı DB üstüne restore yapılmaz. Yedek sonrasındaki talepler, davet/kapanış, teklifler, ödemeler ve destek kayıtları ayrı kaynaklarla uzlaştırılır; olası kayıp bildirilir, aynı ödeme veya bildirim yeniden işlenmez varsayımı yapılmaz. RPO/RTO gerçek onay değilse taahhüt edilmez.

## İzole staging provası · 2026-12-01 UTC

Cloud Docker Compose, PostgreSQL 17; `tellboss-staging-r4-release` projesi, `tellboss_r4_release` DB ve ayrı volume. Her iki tam SHA için üretim imajı repo Dockerfile'ıyla başarıyla üretildi. Günlük ve mevcut cihaz provası DB/QR verileri kullanılmadı. İlk toplu başlangıç disk alanı sınırında bilinçli olarak durduruldu; yalnız prova kaynakları temizlenip migration tek seferlik container, API ve ardından web/ops ayrı başlangıcıyla tekrarlandı.

- Önceki imajla boş DB'de 22 migration tamamlandı; yalnız izole DB'ye açıkça sentetik fixture yüklendi (2 otel, 0 QR). Ön yükseltme yedeği `tellboss-staging-r4-release-20261201T181748Z.dump` (başlangıç 18:17:48 UTC), manifest ve SHA256 doğrulandı.
- Aday imajda 23. migration başarıyla uygulandı. API `/ready` ve web `/version` doğru tam SHA/staging döndürdü; `ops:check` status `ok`. `hotel:setup` ile bağımsız üçüncü sentetik otel oluşturuldu, ilk yönetici daveti API üzerinden kabul edildi ve giriş tek otel üyeliğini gösterdi. DB: yeni otelde 3 departman, 3 kategori, 1 yönetici üyeliği, 0 talep.

- Uygulamalar durdurulup önceki `1c4ffe6` imajı aynı DB ile, migration çalıştırmadan başlatıldı. API `/ready`, web `/version` doğru eski tam SHA/staging; `ops:check` status `ok`. 23 migration ve üç otel korundu; yeni otel yöneticisi eski API ile giriş yapıp 3 departman, 3 kategori, 0 oda okuyabildi. Geri dönüş geçti. DB restore gerekmedi; yedekten dönülseydi yeni otel/davet/kabul kayıtları yedek dışında kalacaktı.
- Prova kaynakları ve sentetik geçici yedek temizlendi; gerçek dağıtımda yeni doğrulanmış yedek alınır. Bu dar sağlık/kurulum/geri dönüş kanıtıdır; geniş ticari regresyon, gerçek yayım ve harici uyarı teslimi doğrulanmadı.

## İşletme onayları

Yerel kayıtlar ve kaynak belgeler incelendi. Aşağıdaki gerçek onay kanıtları bulunmadı. Sentetik değerler onay değildir; tarihli özel kanıt referansı eklendiğinde durum güncellenir. Onaylar teknik staging hazırlığını durdurmaz, gerçek yayım/satış öncesi değerlendirilir.

| Karar konusu | Onay verecek yetkili | Durum | Tarihli onay kaynağı / dayanak |
|---|---|---|---|
| Destek kanalı, saatleri, kapsam, sorumlu, öncelik | İşletme sahibi + otel yetkilisi | İşletme onayı bekliyor | Yok · [destek](SUPPORT-OPERATIONS.md) |
| Yanıt süresi/taahhüt, acil çağrı zinciri | İşletme sahibi + destek sorumlusu | İşletme onayı bekliyor | Yok · destek |
| Kurulum ve dönemsel fiyat, para birimi, ücretlendirme birimi/dönem, teklif geçerliliği | İşletme sahibi | İşletme onayı bekliyor | Yok · [teklif](COMMERCIAL-OFFER.md) |
| Gecikme, ek süre, askıya alma, kısmi ödeme, iade, iptal/hizmet hakkı | İşletme sahibi | İşletme onayı bekliyor | Yok · [tahsilat](MANUAL-BILLING.md) |
| Veri işleme amacı, rol/yetki, aktarım alıcısı, saklama/silme, kapanış | İşletme sahibi + yetkili otel/veri sorumlusu | İşletme onayı bekliyor | Yok · [gizlilik](RECOVERY.md), [ayrılış](HOTEL-OFFBOARDING.md) |
| Yedek sıklığı, saklama, RPO/RTO, geri yükleme yetkilisi | İşletme sahibi + altyapı sorumlusu + otel yetkilisi | İşletme onayı bekliyor | Yok · kurtarma (staging örneği ayrı) |
| Yayım ve dış uyarı alıcısı, TLS/DNS ve gerçek pilot ortamı | İşletme sahibi + altyapı sorumlusu | İşletme onayı bekliyor | Yok · dağıtım |

## Yayım sonrası işletim

Yayımda işletmeci web /version, API /ready ve ops:check sonucunu tam sürüm kimliğiyle karşılaştırır. Gerçek altyapı sorumlusu ve alternatif alıcı atanmalıdır; `OPS_ALERT_OWNER` ve güvenli teslim hedefi ortam dosyasında belirlenir. `dc logs ops`, `dc exec ops pnpm ops:check`, `dc logs api` ilk müdahaledir. Sorun giderilmezse yukarıdaki durma/geri dönüş yolu. Müdahale ilgili otelin /staff/hotel-management/support ekranında veya erişim yoksa `pnpm hotel:manage -- support-open OTEL_ID ISLETMECI_EMAIL OZEL_JSON` ile açılır; atama, müdahale ve ayrı otel teyidi destek sözleşmesine göre kaydedilir. Staging stdout yerel sinyaldir, gerçek alıcıya ulaşma kanıtı değildir.

**Kısa müşteri duyurusu taslağı (yayımlanmadı):** Tellboss'un yeni sürümünde oda QR ve resepsiyon talepleri, vardiya devri, yönetim görünümü, otel kurulumu ve destek kayıtları hazırlandı. Kurulum, hizmet dönemi, destek kapsamı ve ticari şartlar yetkili taraflarla ayrıca teyit edilecektir. Bu duyuru pilot sonucu, hizmet garantisi veya canlı satış onayı değildir.
