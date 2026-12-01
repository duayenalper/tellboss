# Ürün ve uygulama kararları

Bu kayıt, v2 için seçilen yaklaşım ile yeni bir yola ne zaman geçilebileceğini açıklar. İlk kayıtların dayanağı 1 Aralık 2026 tarihli [ana plan](MASTER-PLAN.md) ve onun benimsediği geliştirme düzenidir. İşlerin ilerleyişi [ROADMAP](../ROADMAP.md) üzerinde tutulur.

## Başlangıç kararları

| Kimlik | Seçim | Gerekçe ve etkisi |
|---|---|---|
| K01 | Geliştirme alanı `v2`, v1 referansı `archive/tellboss-v1` | Eski prototipe geri dönülebilir. Yeni çalışma ürün ve veri sözleşmesinden başlar. |
| K02 | TypeScript, NestJS modüler monolit, Prisma/PostgreSQL ve role göre Next.js web yüzeyleri | İlk sürümün API, veri ve kullanıcı deneyimini tek geliştiriciyle sürdürülebilir kapsamda tutar. |
| K03 | Oda QR'ı yeni talep bağlamı sağlar, süreli takip bağlantısı tek talebe aittir. | Bir odanın ardışık misafirlerinin talep görünürlüğü ayrılır. |
| K04 | Personel ilk aşamada mobil web kullanır. Resepsiyon aynı kuyruğa telefonla gelen işi girer. | İlk pilot mevcut vardiya ve cihaz alışkanlıklarıyla yürütülebilir. |
| K05 | FAST adım başına ilgili teknik kontrolü, FINAL roadmap düzeyinde işlevsel kabulü taşır. | Paketlerin sonucu kısa tutulur, teknik ve saha kabulü ayrı kayıtlarla izlenir. |
| K06 | Ticari sürümde otel hizmet hakkı ile ödeme kaydı ayrı izlenir. İlk satışta yetkili manuel teyit desteklenir. | İlk otel, ödeme otomasyonunun tamamlanmasını beklemeden kurulabilir. |

## Koşula bağlı kararlar

| Yol | Açılma koşulu | Koşul oluştuğunda ilk iş | Yeniden ana akış |
|---|---|---|---|
| X1.Y1.A1 · Expo personel istemcisi | Pilot, kapalı tarayıcı bildirimi veya zorunlu bir cihaz özelliği ihtiyacını gösterir. | Gerekli akışı ve desteklenen cihazı belirleyip ortak API'ye bağla. | R3.Y3.A2 kapsamında yeniden pilot |
| X2.Y1.A1 · PMS bağlantısı | Tekrar veri girişi ölçülür, müşteri sağlayıcı erişimi ve kullanım kapsamını sağlar. | Oda/konaklama eşlemesi ve veri sahipliğini belirle. | R4.Y1.A1 kurulumu |
| X3.Y1.A1 · Ödeme otomasyonu | Manuel teyit hacmi karşılamaz veya iş modeli sağlayıcı entegrasyonu gerektirir. | Paket–sağlayıcı eşlemesini ve teyit akışını belirle. | R4.Y2.A2 ve R4-FINAL |
| X4.Y1.A1 · Olay dağıtımı | Ölçülen kuyruk veya bildirim gecikmesi kararlaştırılan sınırı düzenli aşar. | Aynı yükte darboğazı ölç, düzeltmenin etkisini karşılaştır. | İlgili roadmap'in FINAL'ı |
| X5.Y1.A1 · Metin sınıflandırma | Pilot, kategorisiz isteklerden doğan yönlendirme yükünü ortaya koyar. | Onaylı örneklerle hedefi belirle, personelin düzeltebileceği öneriyi tasarla. | Yeni özellik dalgası |

Yeni karar alındığında tarih, kararın sahibi, dayandığı saha gözlemi veya teknik ölçüm, değişen görev kimlikleri ve yeniden değerlendirme koşulu eklenir. Önceki karar değiştirilirse yeni kayıt eski kimliğe bağlanır. Böylece daha önce üretilen promptların hangi varsayımla yazıldığı izlenebilir.

## K07 · R3 saha kabulünü erteleme, R4 teknik geliştirmesi

1 Aralık 2026 — Ürün sahibi kararı: fiziksel iPhone/basılı kart, gerçek otel kapsamı, uyarı alıcısı ve vardiya teyidi en sona ertelenir. Yazılımla QR çözme ve yerel tarayıcı talep/takip zinciri geçtiğinde R4.Y1.A1 teknik olarak uygulanabilir. Bu karar R3-FINAL saha durumunu değiştirmez; gerçek pilot, ticari kabul ve satışa hazır olma iddiası değildir. R3-FINAL DIŞ KANIT BEKLİYOR olarak kalır; saha kanıtları ürün sahibiyle son kabulde tamamlanır.
