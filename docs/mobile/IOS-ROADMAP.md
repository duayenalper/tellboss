# TellBoss — iOS öncelikli geliştirme planı

**Temel:** `50aed9e` (149/149 kullanıcı senaryosu, 48 CTA, 89 teknik test, anahtarsız .menu uçtan uca). Tarih: 2026-12-10. Bu sonuçlar yerel kabul, üretim veya Apple onayı değildir.

## Hedef ve sınırlar

- Guest: QR'dan doğrudan tarayıcı, üyelik ve uygulama indirme zorunlu değil; iPhone Safari öncelikli.
- Operator: mevcut `apps/operator` React uygulamasının Capacitor ile iOS'a paketlenmesi; Android daha sonra.
- Marketing ve menü aracı webde kalır. NestJS, PostgreSQL, plan matrisi, tenant/rol kapsamı, yayın ve sipariş kuralları korunur. Legacy `mobile-app/` ve `backend/` dondurulmuş kalır.
- Gerçek iOS derleme, Apple imzalama, APNs ve fiziksel cihaz kabulü Linux üzerinde başarılı ilan edilmez. İzinsiz üretim deployment, gerçek müşteri/ödeme, secret commit yok.

## Bulut → ilk MacBook kapısı

| Dilim | Ortam | Somut çıktı / kabul |
| --- | --- | --- |
| M01-A — temel durum ve sözleşme | Bulut | Sürüm sabitlenir; mevcut auth, origin, API, snapshot ve canlılık envanteri; yerel regresyon kapısı çalışır. |
| M01-B — ortam ve tarayıcı bağlantı sözleşmesi | Bulut | Açıkça izinli origin yapılandırması, HTTPS staging için ayrı config şablonu, aynı-origin Guest proxy sözleşmesi, local/production ayrımı; testler. Mevcut local preview davranışı korunur. |
| M01-C — staging hazırlığı | Bulut + yetkili servis | Ayrı DB/snapshot, kalıcı HTTPS host ve geri alma planı; yetki/host yoksa yerel hazırlık tamamlanır, gerçek staging kapısı açıkça bekler. Gerçek staging yazma işlemi izin gerektirir. |
| M02-A — Guest responsive/WebKit | Bulut | 320/375/390/430 px, dokunma, safe area, klavye, navigasyon, erişilebilirlik; kullanılabiliyorsa WebKit otomasyonu, yoksa blokör. |
| M02-B — Guest bağlantı ve QR | Bulut | QR bağlamı, TR/EN, sepet/istek tekrar davranışı, offline snapshot ve ağ dönüşü, geri bildirim/OTP; gerçek tarayıcı otomasyonu. Fiziksel QR/Safari kabulü Mac/iPhone kapısında. |
| M03-A — iOS paket temeli | Bulut | Uyumlu Capacitor sürümü (paket seçimi doğrulanmış), yalnız Operator, npm/pnpm lockfile; native iOS proje iskeleti, build/sync komutları ve web regresyonu. Bundle ID/dev scheme taslak; gerçek Apple ID tahsis edilmez. |
| M03-B — ilk iOS teslim hazırlığı | Bulut | Release API HTTPS yapılandırması; bağlantı/oturum kararları, gerekli app metadata/simge, Mac runbook; build/sync Linux'ta mümkün olan ölçüde. Native derleme yapılmış sayılmaz. |
| MAC-01 — ilk MacBook geçişi | MacBook + iPhone | Xcode/Simulator derleme, imzasız simulator açılışı, staging API oturum ve temel sipariş/kuyruk; Safari gerçek cihaz QR. Xcode, cihaz ve HTTPS staging gereksinimleri burada doğrulanır. |

**MacBook'a geçiş:** M01-A/B, M02-A/B ve M03-A/B yerel kabulden sonra; M01-C gerçek staging erișimi gerekiyorsa paralel açık blokör olarak tutulur. Native bağlantı güvenilirliği MAC-01'de kanıtlanmadan sonraki mobil özellikler tamamlanmış sayılmaz. Tahmin: bulut hazırlığı 4–6 iş günü; kapsam/erişim ve WebKit bulgularına göre değişir.

## İlk MacBook doğrulamasından sonra

| Paket | İş | Kabul |
| --- | --- | --- |
| M04 | Operator mobil navigasyon, tahta/kuyruk, feedback, stok, kampanya, marka, plan | Rol ve paket kapsamını koruyan iPhone arayüzü; web regresyonu. |
| M05 | Oturum ve lifecycle, tekrar bağlantı, foreground resync, SSE/poll | Oturum devamı/çıkış, ağ geri gelişi, veri kaybı yok; cihaz doğrulaması. |
| M06 | Push tasarımı ve APNs entegrasyonu | Mevcut PG outbox ve yetkili personel cihazına bildirim; sandbox/gerçek cihaz ve APNs kimliği ayrı kapı. |
| M07 | iPhone saha beta | Kilitli/arka plan, bağlantı kesintisi, gerçek Safari Guest → iOS Operator, Cafe/Hotel roller. |
| M08 | TestFlight/App Store | Yetkili Apple hesabı, imza, gizlilik beyanı, mağaza uyumluluğu; gerçek ödeme/abonelik kuralları incelemesi. Apple onayı garanti değildir. |

## Bağlantı kararları (M01-A)

| Ortam | Guest | Operator | API/DB/snapshot |
| --- | --- | --- | --- |
| Local | 5174, Vite same-origin `/v1` | 5175, Vite same-origin `/v1` | 3000/5432, yerel snapshot; console mail |
| Staging | Tahsis edilecek HTTPS host, aynı-origin `/v1` | HTTPS host, ayrı dev native build | Ayrı DB ve snapshot alanı; test mail |
| Production | Yetkili HTTPS Guest host, aynı-origin `/v1` ve snapshot/CDN | HTTPS web + native API bağlantısı | Mevcut monolit, ayrı prod DB/secret/CDN; yalnız onaylı yayın |

Gerçek hostlar/kimlikler şu an tahsis edilmiş varsayılmaz. Guest için same-origin API tercih edilir; Safari üçüncü taraf cookie bağımlılığına sokulmaz. Mevcut staff/guest cookie HttpOnly, SameSite=Lax; Secure production. Capacitor WebView'de cookie davranışı, native origin ve HTTPS API oturum sözleşmesi ayrı doğrulama gerektirir. Mevcut oturumları JS localStorage veya gömülü secret'a taşımayız. Native oturum taşıma kararı güvenli platform depolama ve sunucu iptal modeliyle M03/M05'te onaylanır. SSE + ~12s poll mevcut; arka plan push yerine geçmez. Native uygulamada plan/ödeme ekranı mağaza politikasına göre ayrı değerlendirilecek.

M01-B ayrıntılı [bağlantı sözleşmesi](CONNECTION-CONTRACT.md) ve [staging API env şablonu](staging-api.env.example); M01-C [staging/geri dönüş runbook](STAGING-RUNBOOK.md).

## İlerleme kuralı

Her **“sıradaki adıma geç”** komutu yalnızca aktif mobil dilimin bir sonraki işi: `docs/dev/STATE.md` ve ilgili `docs/acceptance/Mxx.md` oku; uygula, gerçek testleri kaydet, açık kapıları belirt, commit/push. Kapı geçmeden sonraki dilim yok; harici erişim bekliyorsa bağımsız yerel işleri tamamla ve harici kabulü bekleyen olarak koru. Gerçek Mac geçişinde kullanıcıya net runbook ve gereken erişim listesi verilir.
