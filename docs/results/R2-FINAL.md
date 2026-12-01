# R2-FINAL · Vardiya operasyonunun bütünleşik kabulü

**Karar: GEÇ.** 1 Aralık 2026 (UTC). Sentetik yerel kabul; gerçek pilot gözlemi değildir.

## Aday ve ortam

- Başlangıç ve sınanan kod: `fbfe0f7d990c14be67966cfb4c70dc121a2373ef` (yerel v2); R1 kapanışı `edc244e` ata commit’idir.
- Ayrı temiz detached worktree; Linux, Node 24.22.3, pnpm 11.25.0, Docker 29.9.2, Compose 2.40.3, PostgreSQL 17, Prisma 6.19.3, Next 16.4.6, Playwright/Chromium. Ayrı misafir/personel tarayıcı bağlamları, sentetik iki otel ve 304 odaları. Günlük veritabanı kullanılmadı.
- Kilitli kurulum (yazılabilir pnpm store), örnek ortamlar ve QR anahtarı, migration, seed, `pnpm check:fast -- all`, `pnpm build`, 13 API test betiği başarılı. R2'ye özel FINAL komutu bulunmuyor; gerçek tarayıcı/API/DB kontrolleri ayrıca yapıldı.

## Altı adım

| Adım | Gözlenen kabul kanıtı |
|---|---|
| R2.Y1.A1 | Telefonla 304 klima kaydı yanlış kat hizmetleri kuyruğundan teknik servise gerekçeli taşındı; üstlenme ve bekleme sonrası ikinci teknik görevliye devredildi. Kimlik, ilk açılış, telefon kanalı ve açan personel korundu. Geçmiş ROUTED → CLAIMED → REASSIGNED; ilk ve yeni görevlinin listeleri doğru. |
| R2.Y1.A2 | Bekle/sürdür; ayrı QR talebinde misafir itirazı aynı kaydı açtı, yeniden üstlenme ve ikinci çözüm sonrası onayla kapandı; iki RESOLVED olayı. Geç itiraz açık eylemi önceki kayda bağlı tek yeni talep ve tekrarda aynı takip verdi. Ayrı süreli testte otomatik kapanış ve değişmeyen son tarih doğrulandı. |
| R2.Y2.A1 | Gerçek DB olaylarıyla 23:50–00:20 senaryosu: ilk üstlenme 5 dk, toplam 30 dk, bekleme hariç 20 dk; tam hedef içinde. Birim testleri dahil 30 dk ve sınır +1 ms davranışını doğruladı. |
| R2.Y2.A2 | İki eşzamanlı işleyici, bir vardiya ve bir yönetici yükseltmesi. Sentetik test politikası kullanıldı. İzole DB'de geçici teslim hatası üretildi, PENDING/deneme kaydedildi; çözüm sonrası yeniden başlatılan işleyici teslimi CANCELLED yaptı, eski uyarı aktif kutuya girmedi. |
| R2.Y3.A1 | Gerçek tarayıcıda resepsiyon telefon kaydı, teknik kuyruğa yönlendirme, üstlenme, devir; eski Benim işlerim listesinden çıktı, yeniye girdi, devir özeti ve aktör/kanal korundu. |
| R2.Y3.A2 | Yönetici tüm grup/metrik drilldown satırları aynı fotoğrafın sayısı, günü ve değerlendirme anıyla eşleşti; gerçek tarayıcı sayaca dokunup filtreli listeyi açtı. İki otel 304 kapsamı ayrık; EN QR/takip/itiraz ve TR onay, yenilemede dil tercihi korundu; iç not ekranda ve API'de yok. |

## Regresyon ve dış kanıt

- R1 QR → kayıt → üstlenme → çözüm → aynı takip zinciri geçti. Eşzamanlı aynı gönderim niyeti aynı sonucu verdi; iki görevlinin eşzamanlı isteğinde CLAIMED/UNAVAILABLE, kazananın tekrarında ALREADY_MINE. Misafir API'sinde iç not ve sorumlu kimliği yok. Geç itirazın tekrarı ikinci bağlı kayıt üretmedi (SQL sayımı 1).
- Ana Compose projesi `tellboss-r2-final-4bc7cf0baa`; bağımsız yaşam döngüsü projesi `tellboss-r2-final-lifecycle-42b407aace`. Yalnız bu oturumun test süreçleri ve volume'ları temizlendi.
- Ürün kodunda ek kabul düzeltmesi gerekmedi. GitHub Actions `v2` sorgusunda liste boş; uzakta başarı iddiası, push veya gerçek dağıtım yok.
- Hizmet hedefleri, itiraz süresi, ikinci eşik, devir yetkisi ve vardiya muhatapları saha teyidi bekler. Fiziksel QR ve gerçek otel/cihaz gözlemi R3 pilot girişine aittir.

**Geçiş:** R3.Y1.A1 · Pilot ortamı.
