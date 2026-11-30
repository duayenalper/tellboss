# Tellboss 2.0

Tellboss, otel misafirinin isteğini ilgili departmana ulaştırır ve vardiya değiştiğinde açık işin kime devredildiğini görünür kılar. Oda QR’ından açılan havlu talebi ile resepsiyonun telefonla aldığı klima arızası aynı operasyon kuyruğunda izlenecektir.

**Çalışma dalı** `v2`. Bu dalda ürün sözleşmeleri ve yürütülebilir iş planı bulunur. Yerel geliştirme çalışma alanı pnpm ile yönetilir. Eski sürümün kodu ve Git geçmişi [Tellboss v1 arşiv dalında](https://github.com/duayenalper/tellboss/tree/archive/tellboss-v1) bulunur.

## Yerel geliştirme

### Önkoşullar

- Node.js 24.x (kök `engines`: `>=24 <25`), pnpm 11.25.0 (kök `packageManager`).
- Docker Engine veya Docker Desktop çalışır durumda ve Docker Compose v2 (`up --wait` destekli).
- Yerel portlar 3000 (web), 3001 (API) ve 5432 (PostgreSQL) boş olmalı.

### İlk kurulum (bir kez)

Temiz checkout'ta repo kökünden:

```sh
node --version
npm install --global pnpm@11.25.0
pnpm --version
pnpm install --frozen-lockfile
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

pnpm zaten doğru sürümde kuruluysa global kurulum gerekmez. Örnek değerler yalnız yerel geliştirme içindir. Ortam dosyaları Git'e eklenmez.

### Günlük başlangıç ve durdurma

```sh
pnpm dev
```

Komut Docker erişimini kontrol eder, PostgreSQL'i başlatır, sağlık kontrolü hazır olana kadar bekler ve API ile web'i birlikte çalıştırır. Uygulama süreçlerinden biri hata ile sonlanırsa diğer süreç de durdurulur ve kök komut hata kodu döndürür. Docker kapalıysa önce Docker'ı başlatın. PostgreSQL başlamazsa `docker compose logs postgres` ile inceleyin.

| Hizmet | Yerel adres / kontrol |
|---|---|
| Web | http://localhost:3000 |
| API | http://127.0.0.1:3001/health |
| PostgreSQL | 127.0.0.1:5432; `docker compose ps` |

Web, sağlık uç noktasını sunucu tarafından çağırır. API yanıt vermiyorsa bunu gösterir. Sağlık yanıtı yalnız API'nin HTTP isteğine cevap verdiğini bildirir; veritabanı bağlantısı henüz test edilmez.

Durdurmak için `Ctrl+C` ile web ve API süreçlerini sonlandırın, ardından `pnpm dev:stop` ile PostgreSQL'i durdurun. Bu komut volume'u silmez; günlük kullanımda `docker compose down -v` kullanmayın.

### Ortam değerleri

| Dosya | Değişken | Okuyan / anlamı |
|---|---|---|
| Kök `.env` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Docker Compose / PostgreSQL ilk veri dizini kurulumu |
| Kök `.env` | `POSTGRES_PORT` | Docker Compose / yalnız yerel makineye yayınlanan port |
| `apps/api/.env` | `API_PORT` | NestJS / dinleme portu (varsayılan 3001) |
| `apps/api/.env` | `DATABASE_URL` | Sonraki veri entegrasyonu için API'ye ayrıldı; R0.Y2.A1'de okunup bağlantı kurulmaz |
| `apps/web/.env.local` | `API_URL` | Next.js sunucusu / sağlık çağrısının hedefi |

API veya PostgreSQL portunu değiştirirseniz diğer dosyadaki ilgili URL'yi de uyarlayın. Var olan PostgreSQL volume'unda ilk kurulum kullanıcı/parola değerlerini değiştirmek veritabanındaki hesapları otomatik değiştirmez. Veritabanı bilgisi web ortamına veya `NEXT_PUBLIC_*` alanına konmaz.

### Teknik kontroller

```sh
pnpm typecheck
pnpm build
```

Kök betikleri çalışma alanındaki `packages/contracts`, `apps/api` ve `apps/web` paketlerini bağımlılık sırasıyla çalıştırır. Ortak paket bu aşamada yalnız TypeScript sağlık yanıt tipini sağlar.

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
