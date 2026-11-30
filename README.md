# Tellboss 2.0

Tellboss, otel misafirinin isteğini ilgili departmana ulaştırır ve vardiya değiştiğinde açık işin kime devredildiğini görünür kılar. Oda QR’ından açılan havlu talebi ile resepsiyonun telefonla aldığı klima arızası aynı operasyon kuyruğunda izlenecektir.

**Çalışma dalı** `v2`. Bu dalda ürün sözleşmeleri ve yürütülebilir iş planı bulunur. Uygulamayı yerelde çalıştırma komutları teknik temel adımında eklenecektir. Eski sürümün kodu ve Git geçmişi [Tellboss v1 arşiv dalında](https://github.com/duayenalper/tellboss/tree/archive/tellboss-v1) bulunur.

## Bir oturum nasıl başlar?

[Çalışma kurallarını](AGENTS.md) oku, [ROADMAP](ROADMAP.md) içinden sıradaki adımı seç ve o adıma ait paket ile sözleşmeyi aç. Başlangıç paketi [R0.Y1.A1](docs/packets/R0.Y1.A1.md). “Sıradaki adımın promptunu ver” planlama çıktısı üretir. “Aktif adımı FAST uygula” geliştirmeyi başlatır. “R0-FINAL’ı çalıştır” ilgili roadmap’in bütünleşik kabulünü yürütür.

## Bir bilgiye nereden ulaşılır?

| Aradığın bilgi | Yetkili kayıt |
|---|---|
| Onaylanan ilk harita, görev tanımları, bağımlılıklar ve ilk kapsam | [Ana plan](docs/MASTER-PLAN.md) |
| Uygulanan adım, sonuç, koşullu yol ve kapanış durumu | [Canlı yol haritası](ROADMAP.md) |
| Otelin ihtiyacı, roller ve ürün sınırı | [Ürün](docs/PRODUCT.md) |
| Bileşen sınırları ve API | [Mimari](docs/ARCHITECTURE.md) |
| Kayıtlar, ilişkiler ve tutarlılık | [Veri modeli](docs/DATA-MODEL.md) |
| Otel izolasyonu, misafir bağlantısı ve erişim | [Güvenlik](docs/SECURITY.md) |
| Misafir, personel ve yönetici ekranlarında davranış | [Arayüz standardı](docs/DESIGN-SYSTEM.md) |
| Varsayımlar, tercihler ve yeniden değerlendirme koşulları | [Kararlar](docs/DECISIONS.md) |
| Paket yazma ve uygulama | [Promptlar](docs/PROMPTS.md) |
| Doğrulama senaryoları ve pilot ölçüleri | [Test standardı](docs/TESTING.md) |
| Kabul kararı ve hangi kanıtın yeterli olduğu | [Kalite ve kabul](docs/QUALITY-MODEL.md) |
| Bilinen ve ertelenen mühendislik sorunları | [Teknik borç](docs/TECHNICAL-DEBT.md) |
| Yeni oturuma devir | [Devir rehberi](docs/STATUS.md) |
| Gerçekleşen roadmap kapanışlarının kayıt biçimi | [Sonuç kayıtları](docs/results/README.md) |

Ana plan yayımlanan ilk sürümü korur. Değişen tasarım sahip belgede, değişikliğin nedeni karar kaydında, ilerleme ROADMAP’te tutulur. Bu belgeler kurulurken uygulama bileşenleri ve çalıştırma komutları ilgili geliştirme adımlarına bırakılmıştır.
