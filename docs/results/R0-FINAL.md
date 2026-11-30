# R0-FINAL · Temel sistem kabulü

**Karar: GEÇ.** 30 Kasım 2026 (UTC). R0'ın altı adımının teknik, belge ve tarayıcı ölçütleri karşılandı. Saha varsayımları doğrulanmış otel verisi değildir; R1 ayrı uygulama oturumunda başlar.

## Sürüm ve ortam

- Repo: `duayenalper/tellboss`, yerel `v2`.
- Başlangıç adayı: `63d42ce6b04060c074921b3b173620741bf5cb90` (beklenen referansla eşleşti, çalışma ağacı temizdi).
- Fiilen sınanan son kod adayı: `348cd1f80dcc0ca98e9f609f45b4b9f1b724b918`. Bu commit yalnız misafir ekranı odağı ve Next geliştirme göstergesi düzeltmesini içerir. Kapanış belgesi/ROADMAP commit'i kod adayından ayrıdır.
- Linux 6.18.57, Node.js 24.22.3, pnpm 11.25.0, Docker Engine 29.9.2, Compose v2.40.3, PostgreSQL 17 imajı, Next.js 16.4.6, Prisma 6.19.3. Playwright ile Chromium 156.0.8078.79, masaüstü 1440×900 ve mobil emülasyon 360×800 (dokunma etkin).
- Otomasyon yerel geçmişten bağımsız, temiz checkout oluşturdu; ilk adayda `tellboss-final-dd34a8a6-e5f`, son adayda `tellboss-final-b73cd31c-68a` Compose projeleri ve kendi boş PostgreSQL volume'ları kullanıldı. İlave davranış/persistans kontrolü başka temiz checkout ve `tellboss-final-manual-ebfab4a314` projesinde, `tellboss_final_manual` veritabanında yapıldı. Günlük `tellboss-dev_postgres-data` kullanılmadı/değiştirilmedi.

## Altı adımın kabul kanıtı

| Adım | FINAL ölçütü ve gözlenen kanıt | Sonuç |
|---|---|---|
| R0.Y1.A1 | [Pilot ihtiyaç kaydı](../pilot/ilk-otel.md): havlu ve klima için mevcut (varsayım) ve hedef akış, fayda gören kişi, kanal, sorumlu ve başarı hesabı aynı sayfada. Havlu ilk üstlenme süresi, klima devir kayıt oranı hesaplanabilir. Dört rol ve somut görüşme soruları var; gerçek görüşme/ölçüm uydurulmamış. | DOĞRULANDI |
| R0.Y1.A2 | [Ürün sözleşmesi](../PRODUCT.md): R1 açık–işlemde–çözüldü ve R2 bekleme/devir/yeniden açma/kapanış tablosu aktör, durumu, sahibi ve misafire açık sonucu ayırıyor. Altı rolün otel/bölüm yetkileri, iç not ve açık çözüm alanı ayrı. QR oda bağlamı, takip tek talep kapsamı. Hizmet süresi, itiraz penceresi, devir yetkisi ve acil iletişim için soru, karar sahibi ve etki kaydedilmiş. | DOĞRULANDI |
| R0.Y2.A1 | [README](../../README.md) ilk kurulumunda kilitli bağımlılıklar, örnek ortam dosyaları, Prisma üretimi, Docker hazır olma, migration ve seed ile `pnpm dev` kullanılabildi. İlk ve düzeltilmiş son adayda `pnpm check:final:r0` çıkışı 0. İlave testte yalnız test DB'sindeki otel adı “Sentetik Otel A — R0 Kanıt” yapıldı; Ctrl+C ve `pnpm dev:stop` sonrası aynı test volume'u ile `pnpm dev` yeniden başlatıldığında, yeniden seed olmadan değiştirilen ad ve 2/2/2 kayıt korundu. | DOĞRULANDI |
| R0.Y2.A2 | Boş DB'ye `20261130000100_initial_membership` migration'ı uygulandı. İki seed sonrası otomasyonun sayım kontrolü 2 otel, 2 kullanıcı, 2 üyelik. Prisma validate/generate, OpenAPI tip eşleşmesi, API/web tip ve derleme geçti. Yayımlanan OpenAPI JSON kaynakla aynı; sağlık JSON'u API canlılığını bildirdi. Üye olunan otel 200, diğer otel 403 `HOTEL_ACCESS_DENIED`. Yalnız test DB'sinde değiştirilen ad hem API yanıtında hem web ana ekranında görüldü; yeniden başlatma sonrası da korundu. Üretim API'si `NODE_ENV=production`, demo değişkeni true olsa dahi 401 `DEMO_DISABLED`; üretim web'inde iki yerel demo rotası 404. | DOĞRULANDI |
| R0.Y3.A1 | Son adayda her iki ekran masaüstü ve dar mobil Chromium emülasyonunda kullanıldı. HTTP 200'den bağımsız gerçek tarayıcı etkileşimleri ve ekran görüntüleri aşağıda. Mobilde geliştirme göstergesi örtüşmesi ve ilk odak düzeltildi, tekrar geçti. | DOĞRULANDI |
| R0.Y3.A2 | [Komut rehberi](../../README.md#komut-rehberi-repo-kökünden), AGENTS ve [test standardı](../TESTING.md#r0-final-kontrol-ayrımı) görev ayrımı tutarlı. Yerel FAST tüm kapsamlar 0; bilinmeyen kapsam 2. FINAL ayrı, temiz checkout otomasyonu olarak iki adayda da 0; otomatik kabul kararı yazmadı. [FAST CI](../../.github/workflows/fast.yml) v2 push/PR, [FINAL CI](../../.github/workflows/r0-final.yml) elle tetikleme; YAML ve kök betik eşleşmeleri incelendi. GitHub çalıştırması gözlenmedi; yerel kanıtla karıştırılmadı. | DOĞRULANDI |

## Tarayıcı ve tekrar doğrulama

Playwright ile son adayın `http://localhost:3000/demo/guest` ve `/demo/shift` yollarında gerçek etkileşimler; ilk yükleme, form, takip, kuyruk, devir öncesi/sonrası ekran görüntüleri alındı ve incelendi.

| Senaryo | 1440×900 masaüstü | 360×800 mobil emülasyon |
|---|---|---|
| QR bağlamı ve kategori | Oda 204, TR/EN geçişi, boş kategori uyarısı; havlu seçildi. | Oda 204, TR/EN geçişi, boş kategori uyarısı; klima seçildi. |
| Gönderim, hata ve takip | Gönderiliyor → bağlantı hatası → açıklama/kategori korunarak yeniden dene → açık takip, son güncelleme ve durum ilerletme. | Aynı akış geçti; ana düğme 48 px yüksekliğinde, genişlik içinde ve tıklanabilir. |
| Misafir görünürlüğü | Takipte iç not, görevli, diğer oda/talep yok. EN metinleri ve geçersiz QR/süre dolmuş takip resepsiyon yolu görüldü. | Aynı sınırlar ve EN metinleri görüldü. |
| Kuyruk, detay ve devir | Oda, geçen süre, durum ve sahip okunuyor. Klima DEMO-102, 14:05, Görevli A → Görevli B; kimlik/zaman korundu, devir bekleyen sayı 1 → 0. İç not personel detayında. | Aynı değerler, kart düzeni ve yeni sahip görüldü; yatay taşma yok. |
| Erişilebilirlik ve geri bildirim | Tab ile dil, kategori, açıklama, ana eylem; kuyruk satırı ve Enter; görünür odak, geçişte başlığa ve dönüşte satıra odak. Boş gerekçe uyarısı ve hata/yükleniyor/boş kuyruk ayrımı. | Aynı sekme ve etkileşim kontrolleri; oda/sorumlu ve ana eylem yatay kesilmedi, ana düğmeler kaydırılarak erişilebilir ve üzerlerinde engel yok. |

Son adayda iki tarayıcı senaryosu başarılı, JavaScript sayfa hatası yok. Tarayıcı konsolundaki tek kaynak 404'ünün `/favicon.ico` olduğu ayrı gözlendi; R0 işlevi veya erişilebilirlik ölçütünü etkilemeyen kozmetik ayrıntı.

## Bulgular, düzeltmeler ve yeniden sınama

| Bulgu | Sahibi | Düzeltme / kanıt |
|---|---|---|
| R0-F001: 360 px ekranda Next.js geliştirme göstergesi gönder düğmesinin solunu ve kuyruk satırının bir bölümünü örtüyordu. İlk form başlığı da geliştirme Strict Mode çift effect çalıştırmasında gereksiz odak alabiliyordu. | R0.Y3.A1.G3 | `348cd1f80dcc0ca98e9f609f45b4b9f1b724b918`: geliştirme göstergesi kapatıldı, odak yalnız gerçek görünüm değişiminde başlığa taşınıyor. Mobil ekran görüntüsü, düğme kenar/orta hit-test'i, yatay taşma, Tab/Enter ve iki akış yeniden geçti. Son kod adayında temiz otomatik FINAL yeniden 0. **Kapalı.** |
| İlk tarayıcı denemesi web için README'deki localhost yerine 127.0.0.1 kullanınca Next'in geliştirme HMR origin engeli gözlendi, istemci etkileşimi tamamlanmadı. | R0.Y3.A1 / test ortamı | README'deki gerçek web adresi localhost ile tekrar edildi; izinleri genişletmeden iki görünümde tüm etkileşimler geçti. Ürün kurulumunda eksik manuel adım yok. **Kapalı (test adresi düzeltildi).** |

Otomasyonun geliştirme süreçlerini sonlandırmasında SIGINT/SIGTERM logları beklenen temizleme davranışıdır; üst FINAL betiğinin çıkışı her iki çalıştırmada 0. Manuel denemelerde yalnız kendi işlem grupları durduruldu; otomatik ve manuel Compose projeleri, volume'ları ve geçici checkout'lar kaldırıldı. Son kontrolde 3000/3001/5432 dinleyicisi yok; günlük PostgreSQL container'ı önceki gibi durdurulmuş ve günlük volume mevcut.

## Kalan dış kanıt ve sınırlar

- Fiziksel telefon/gerçek cihaz kullanılmadı. Bu R0 için istenen masaüstü ve dar mobil tarayıcı emülasyonu tamamlandı; basılı gerçek QR ve fiziksel cihaz/saha kanıtı ilgili sonraki FINAL'larda alınacak.
- `git ls-remote origin refs/heads/v2` sonucu `22e549727cfa3bed0d7bb4599689469628a8c1af`; GitHub v2 yerel adaylardan eski. `gh run list --repo duayenalper/tellboss --branch v2` boş liste döndürdü. GitHub Actions başarılı sonucu iddia edilmiyor; push veya uzaktan tetikleme yapılmadı.
- Pilot otel, gerçek kanal/departman işleyişi, hizmet süresi/uyarı eşikleri, itiraz penceresi/takip süresi, devir yetkileri, acil iletişim ve gözlem hedefleri saha teyidi bekliyor. Soru ve karar sahipleri ürün/pilot belgelerinde. Bunlar R0 teknik temel kabulünü bloke etmez.
- Kalıcı talep yönetimi, gerçek yetkilendirme/kimlik doğrulama (sentetik demo hariç), kapsamlı izolasyon ve vardiya kuralları R1/R2 kapsamındadır. R0 sonucu pilot, yayın veya ticari kabul değildir.

**Geçiş:** R1.Y1.A1 · Personelin otele giriş yapması. R1 bu kapanışta başlatılmadı.
