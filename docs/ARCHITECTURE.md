# Tellboss 2.0 mimari sözleşmesi

Bu belge hedef mimarinin sorumluluklarını tanımlar. Uygulama ilerlemesi ve teknik kabul [ROADMAP](../ROADMAP.md) üzerinden izlenir. Başlangıç kararlarının kaynağı [ana plandır](MASTER-PLAN.md).

## Çalışma alanı ve sınırlar

| Parça | Tasarlanan sorumluluk | İlk sahibi |
|---|---|---|
| pnpm çalışma alanı | Web, API ve ortak tipleri aynı sürüm geçmişinde tutar. Temiz kurulum ve yerel PostgreSQL başlangıç komutu R0'da belirlenir. | R0.Y2.A1 |
| Next.js web | Misafire QR formu ve tek talep takibi, personele departman kuyruğu, yöneticiye otel görünümü sunar. İlk personel deneyimi mobil webdir. | R0.Y3.A1, R1.Y3.A1, R1.Y4.A1, R2.Y3.A2 |
| NestJS modüler monolit | Kimlik ve otel üyeliği, oda ve yönlendirme, talep yaşam döngüsü, bildirim ve raporlamanın iş kurallarını yürütür. | R0.Y2.A2, R1.Y1.A1 |
| PostgreSQL ve Prisma | Otel kapsamlı ilişkileri korur. Talep ve olayını aynı işlemde saklar. Şema değişiklikleri sürümlü migration zincirine girer. | R0.Y2.A2, R1.Y4.A1 |
| OpenAPI | Web ile API arasında istek, görünür yanıt alanları ve kararlı hata kodlarının sözleşmesini taşır. | R0.Y2.A2.G1 |

## Bir talebin sistemden geçişi

1. Web oda QR'ını sunucuya iletir. API anahtarın durumunu doğrular, otel ve odayı çözer. Misafir kategoriyi ve varsa notunu gönderir.
2. API oda bağlamını, kategoriyi ve departman yönlendirmesini doğrular. Aynı gönderim anahtarıyla gelen tekrar mevcut talebe bağlanır. Kalıcı kayıttan sonra misafire takibi için ayrı bir bağlantı döner.
3. Oturum açmış personelin kuyruk sorgusu doğrulanmış otel üyeliği ve bölümle sınırlanır. Sahiplenme ile olay kaydı tek işlemde yazılır. İkinci görevliye güncel sahiplik sonucu döner.
4. Çözüm ekranındaki iç not ile misafire açık açıklama ayrı işlenir. Takip ekranına misafire ayrılan yanıt alanları gönderilir. Atama ve durum değişikliklerini raporlar aynı kayıtlardan hesaplar.
5. R2'de bildirim yalnız başarıyla kaydedilmiş olaydan üretilir. Teslim durumu ve tekrar denemeler izlenir. İş hâlâ açık mı kontrolü, gecikmiş bir uyarının kapanmış işi tekrar görünür kılmasını engeller.

Veri değişmezleri [veri modeli](DATA-MODEL.md), kimlik ve erişim sınırları [güvenlik sözleşmesi](SECURITY.md) içinde tarif edilir.

## İşletim ortamları

Staging ve pilot ayrımı, tek sürüm imajı, migration sırası ve altyapı uyarıları [dağıtım sözleşmesinde](DEPLOYMENT.md) tanımlanır. İşletim uyarıları otel hizmet bildirimlerinden ayrıdır.

## Büyüme kararları

X1.Y1.A1, pilot mobil webin karşılayamadığı zorunlu bir cihaz özelliğini gösterdiğinde açılır. X4.Y1.A1 için önce aynı veri ve yük altında gecikme ölçülür. İndeks, ayrı işleyici veya WebSocket seçimi ölçülen soruna göre yapılır. Bu kararların bağımlılık ve dönüş noktaları ana planın koşullu yollar tablosundadır.
