# R4-FINAL · Ticari kabul

**Karar: Teknik kabul GEÇ · R4-FINAL DIŞ KANIT BEKLİYOR.** 1 Aralık 2026 UTC. R3-FINAL'ın pilot giriş/çıkış saha durumu değişmedi. Sentetik teknik prova satışa hazır olma onayı, canlı yayın veya gerçek tahsilat değildir.

## Aday ve ortam

- Başlangıç ve sınanan yerel v2: `73c58c5c19b85136065ca2de61c13f2172ddc483`; çalışma ağacı başlangıçta temiz. Ürün kodu ve dağıtım dosyaları önceki `57ce6e259e3726323c7c16a8d0d317c1e5713ce3` ile aynı; fark yalnız ROADMAP ve [sürüm kaydı](../RELEASE-R4.md). Önceki 23 migration, imaj sağlık ve `1c4ffe6` uygulama geri dönüşü kanıtı bu nedenle geçerlidir.
- Cloud Linux, PostgreSQL 17, ayrı Compose projesi `tellboss-staging-r4-final`, DB `r4final`, loopback. Boş DB'ye 23 migration uygulandı; yalnız bu DB'ye sentetik seed ve bootstrap açıkça yürütüldü. Ardından API production derlemesi, APP_ENV=staging, LOCAL_DEMO_ENABLED=false, ayrı QR anahtarıyla başlatıldı. API /ready doğru ortam ve tam SHA, ops:check ok; `pnpm contracts:check` başarılı.
- Ana zincir API, PostgreSQL ve gerçek işletmeci CLI üzerinden yürütüldü. Aynı yeni kurulum kimliğine bağlı Sentetik Otel B FINAL kullanıldı; seed'deki ikinci örnek otel ayrı kaldı. A'nın 304 QR'ı da bu izole DB'de üretildi. Günlük DB ve önceki cihaz provası DB/QR'ı kullanılmadı. Bu oturumda fiziksel kart veya yeni tarayıcı/device matrisi yok; önceki FAST web kurulum/teklif kanıtı ilgili sözleşmelerde, dağıtım imajı web sağlığı sürüm kaydındadır. Teklifin yetkiliye dönen alanları bu oturumda API üzerinden karşılaştırıldı.

## Altı adım ve gözlenen sonuç

| Adım | Teknik sonuç |
|---|---|
| R4.Y1.A1 | GEÇ — `hotel:setup` ilk davet bekliyor; aynı giriş aynı otel/davet; özel dosya yeniden oluşturma aynı davet kimliği; kabul ve giriş sonrası tek üyelik ve ADMIN_ACCEPTED. 304 ve mevcut departman aktarımı ilkinde 1, yeniden 0; kart create tekrarı aynı anahtar ve DB'de tek QR; B kartı doğru yeni oteli, A kartı A'yı açtı. |
| R4.Y2.A1 | GEÇ — /commercial/demo → draft/publish v1 → fiyat revizyonu v2 → eski v1 kabulü 404. Yetkili v2 yanıtında sentetik kurulum 100 TRY, dönemsel 250 TRY, kapsam QR/vardiya/yönetim ve tüm diğer şartlar gönderilen v2 ile eşleşti. Kabul tekrarı aynı tarih/sürüm; DB'de bir kabul, kabul anında 0 ödeme ve 0 dönem. Gerçek fiyat veya SLA sonucu değildir. İç maliyetin bilinmeyen/null ve özel görünüm davranışı önceki FAST kaydında (değişmeyen ticari kod). |
| R4.Y2.A2 | GEÇ — açık otel/teklif ilişkisi; ilk dönem teyit bekler ve vade geçmiş görünür, aktif hak yok. Yanlış USD teyidi REVIEW, hak açmadı. Aynı TRY 350 teyidi iki eşzamanlı ayrı CLI sürecinde aynı sonucu döndürdü; bir CONFIRMED kayıt ve tek etkin dönem. Sonraki dönem oluşturma tekrarı aynı ID; vadesi geçmiş yenileme mevcut hakkı kesmedi; TRY 250 teyidi yalnız sonraki dönemi açtı. Dönem sonu iptali aynı tarihi döndürdü, birinci aktif hak ve veriler korundu. Toplam 2 dönem, 2 CONFIRMED ve 1 REVIEW. Gecikme bilgisi otel yönetim yanıtında görünür; otomatik dış tahsilat bildirimi veya askı politikası varsayılmadı. |
| R4.Y3.A1 | GEÇ — aynı B'nin yanlış oda vakası açıldı, atandı, müdahale ve çözüm ile AWAITING_CONFIRMATION; ayrı otel teyidi ve tekrarında tek CONFIRMED. Beş sıralı olay; sentetik iç not yalnız işletmeci çıktısında. CHANGE/PRODUCT tekrarı tek bağlı geliştirme işi; ayrı CHANGE/CONFIGURATION otel ayarı olarak sınıflandırıldı. Ek aktif sentetik otel kapsam kontrolünde A seçiliyken diğer otelin destek, export ve yönetim çağrıları 403; iki eşzamanlı aynı sürüm atamasından yalnız biri başarılı. |
| R4.Y1.A2 | GEÇ — B'ye yeni HOTEL_ADMIN daveti ve kabul; devir eski B yöneticisinin erişimini kaldırdı. Kapanış isteği → B kapsamlı R3 operasyon JSON export (bir oda, bir talep, anahtar özeti yok) → işletmeci teslim teyidi → ayrı kapanış defteri ile erişim sonu. Eski B yönetici oturumu, QR ve takip erişimi reddedildi; DB aktif B oturumu ve PENDING bildirim 0, silme tarihi null. A'nın 304 QR, talep takibi ve personel kuyruğu çalışmaya devam etti. |
| R4.Y3.A2 | GEÇ (teknik) — güncel derleme /ready ve ops:check ok, 23 migration; [sürüm kaydı](../RELEASE-R4.md) aynı ürün kodunun gerçek Compose web/API/ops başlangıç, yedek ve önceki uygulama imajına dönüş kanıtını içerir (23 migration ve yeni otel korundu). Yeni ticari kurtarma kanıtı aşağıda. Canlı yayın ve işletme onayı ayrı bekler. |

## Ticari veri kurtarma

1 Aralık 2026 19:42:28 UTC, kaynak `tellboss-staging-r4-final`: `scripts/recovery.sh backup` ile özel dizinde dump/manifest, SHA256 doğrulaması; `scripts/recovery.sh restore` ile ağ bağlantısı olmayan yeni `tellboss-recovery-r4-final` container ve ayrı boş volume. Kapanıştan sonraki yedek kullanıldı; kaynakta ödeme, dönem ve destek geçmişi değişmeden kaldı. Satırlar ID sırasına göre tam JSON içerik özetiyle karşılaştırıldı (ham veriler/anahtarlar rapora alınmadı).

| Tablo | Kaynak → geri yüklenen | Sonuç |
|---|---|---|
| ServiceAgreement | 1 → 1 | Birebir satır özeti |
| ServicePeriod | 2 → 2 | Birebir satır özeti (etkinleştirme ve iptal dahil) |
| PaymentConfirmation | 3 → 3 | Birebir satır özeti (2 teyit, 1 inceleme) |
| SupportCase | 3 → 3 | Birebir satır özeti |
| SupportEvent | 9 → 9 | Birebir satır özeti |
| SupportDevelopment | 1 → 1 | Birebir satır özeti |

RecoveryFence uzlaştırılmamış durumdaydı (1 kayıt); kurtarma yordamı oturum, QR, takip ve bekleyen teslimleri güvenli hale getirdi. Karantina kaldırılmadı veya müşteri erişimi açılmadı. Gerçek kurtarmada güncel kapanış/silme defterleri önce uzlaştırılır. Geçici sentetik yedek ve prova kaynakları temizlenir; günlük veri korunur. Ürün kodunda düzeltme gerektiren bulgu gözlenmedi. GitHub Actions sonucu bu oturumda gözlenmedi.

## Bekleyen dış kanıtlar ve karar sahipleri

| Ayrı kapı/karar | Gereken kanıt ve yetkili |
|---|---|
| R3 pilot giriş/çıkış | Otel yetkilisi seçili kapsam, vardiya, yedek süreç ve sorumlu onayı; fiziksel telefon/basılı QR, gerçek uyarı alıcısının teyidi, gerçek vardiya gözlemleri ve yönetici devam/uzat/sonlandır kararı. [R3 kaydı](R3-FINAL.md) açık kalır. |
| Destek koşulları | İşletme sahibi ve otel yetkilisi kanal, saat, kapsam, sorumlu, öncelik; destek sorumlusu yanıt taahhüdü ve acil çağrı zincirini tarihli onaylar. |
| Ticari koşullar | İşletme sahibi kurulum ve dönemsel bedel, para birimi, birim, dönem/teklif geçerliliği, gecikme, ek süre, askı, iade, kısmi ödeme, iptal ve ücretli erişim şartlarını onaylar. |
| Veri işleme ve saklama | İşletme sahibi ve yetkili otel/veri sorumlusu amaç, rol/yetki, aktarım alıcısı, saklama/silme/kapanış; altyapı sorumlusu ile yedek sıklığı, RPO/RTO ve geri yükleme yetkisini onaylar. |
| Satışa hazır olma | İşletme sahibi yukarıdaki koşulları ve pilot kararını ayrı tarihli onaylar; teknik GEÇ tek başına satış onayı değildir. |
| Canlı yayın | İşletme sahibi ve altyapı sorumlusu gerçek ortam, TLS/DNS, yayım yetkisi, uyarı alıcısı ve gözlem sahibi; gerçek dağıtım SHA/sağlık ve alıcının teslim teyidi. |
| İlk ücretli otel | Yetkili müşteri güncel teklif/kapsamı onaylar; işletmeci gerçek ödeme referansını ve ilgili hizmet dönemini doğrular. Sentetik tahsilat buna sayılmaz. |

Devam noktası: dış onay ve R3 saha kanıtlarını [pilot yordamı](../pilot/sinirli-kullanim.md) ile tamamla; satışa hazır olma, canlı yayın ve ilk ödeme kanıtını ayrı kaydet. R4 teknik adımları doğrulandı; ticari kapı dış kanıt bekler.
