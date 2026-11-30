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
pnpm db:start
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

pnpm zaten doğru sürümde kuruluysa global kurulum gerekmez. Örnek değerler yalnız yerel geliştirme içindir. Ortam dosyaları Git'e eklenmez. Mevcut checkout'ta ortam dosyalarını üzerine yazmadan yeni örnek değişkenleri ekleyin ve veritabanı komutlarını çalıştırın. Migration mevcut volume'u silmeden uygulanır; seed yalnız sabit sentetik kimlikleri ekler ve tekrarında kayıtları çoğaltmaz. Şema sıfırlama gerekmez.

### Günlük başlangıç ve durdurma

```sh
pnpm dev
```

Komut Docker erişimini kontrol eder, PostgreSQL'i başlatır, sağlık kontrolü hazır olana kadar bekler ve API ile web'i birlikte çalıştırır. Uygulama süreçlerinden biri hata ile sonlanırsa diğer süreç de durdurulur ve kök komut hata kodu döndürür. Docker kapalıysa önce Docker'ı başlatın. PostgreSQL başlamazsa `docker compose logs postgres` ile inceleyin.

| Hizmet | Yerel adres / kontrol |
|---|---|
| Web | http://localhost:3000 |
| Misafir QR / takip örneği | http://localhost:3000/demo/guest |
| Vardiya kuyruğu / devir örneği | http://localhost:3000/demo/shift |
| API | http://127.0.0.1:3001/health |
| OpenAPI | http://127.0.0.1:3001/openapi.json |
| Yerel otel örneği | http://127.0.0.1:3001/demo/hotels/demo-hotel-a |
| PostgreSQL | 127.0.0.1:5432; `docker compose ps` |

Web, sağlık uç noktasını sunucu tarafından çağırır. API yanıt vermiyorsa bunu gösterir. Sağlık yanıtı yalnız API'nin HTTP isteğine cevap verdiğini bildirir; sağlık uç noktası veritabanı bağlantısını test etmez. Web ayrıca üyelik kapsamlı ayrı örnek sorgusundan otel adını gösterir; erişim veya bağlantı hatasında otel adı gösterilmez.

İki ekran örneğine ana geliştirme ekranından da ulaşılır. Yalnız geliştirme modunda erişilebilirler; ayrıca gerçek otel sorgusundan bağımsız sentetik ekran verisi kullanırlar. Gönderme, takip, gündelik kuyruk ve devir eylemleri yerel ekran durumuyla çalışır; yeniden yüklemede örnekler başa döner. Her ekrandaki “Örnek senaryolar” / “Örnek kuyruk durumları” bölümü hata, yeniden deneme, yüklenme ve boş durumları göstermek içindir. Gerçek QR, kalıcı kayıt ve personel erişimi sonraki paketlere aittir.

Durdurmak için `Ctrl+C` ile web ve API süreçlerini sonlandırın, ardından `pnpm dev:stop` ile PostgreSQL'i durdurun. Bu komut volume'u silmez; günlük kullanımda `docker compose down -v` kullanmayın.

### Ortam değerleri

| Dosya | Değişken | Okuyan / anlamı |
|---|---|---|
| Kök `.env` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Docker Compose / PostgreSQL ilk veri dizini kurulumu |
| Kök `.env` | `POSTGRES_PORT` | Docker Compose / yalnız yerel makineye yayınlanan port |
| `apps/api/.env` | `API_PORT` | NestJS / dinleme portu (varsayılan 3001) |
| `apps/api/.env` | `DATABASE_URL` | Prisma / PostgreSQL bağlantısı; API sorgusu, migration ve seed |
| `apps/api/.env` | `NODE_ENV`, `LOCAL_DEMO_ENABLED` | API / yalnız `development` ve `true` değerleri ile dev betiğinin açık süreç argümanı birlikte sağlanırsa sentetik kullanıcı etkinleşir |
| `apps/web/.env.local` | `API_URL` | Next.js sunucusu / sağlık ve üyelik kapsamlı otel sorgusu hedefi |

API veya PostgreSQL portunu değiştirirseniz diğer dosyadaki ilgili URL'yi de uyarlayın. Var olan PostgreSQL volume'unda ilk kurulum kullanıcı/parola değerlerini değiştirmek veritabanındaki hesapları otomatik değiştirmez. Veritabanı bilgisi web ortamına veya `NEXT_PUBLIC_*` alanına konmaz.

Sentetik kullanıcı A yalnız Sentetik Otel A'ya, kullanıcı B ise Sentetik Otel B'ye üyedir. Örnek API kullanıcısı A'yı sunucuda seçer; istemci yalnız istenen otel kimliğini gönderir. Aktif üyelik koşulu PostgreSQL sorgusunun parçasıdır. Üretimde `NODE_ENV=production`, `LOCAL_DEMO_ENABLED=false` kullanılmalı; normal `pnpm --filter @tellboss/api start` betiği demo argümanı vermez ve otel sorgusu 401 döndürür. Bu örnek gerçek kimlik doğrulama değildir (R1.Y1.A1).

### Sözleşme ve teknik kontroller

Tek kaynak [OpenAPI belgesi](packages/contracts/openapi.json). NestJS belgeyi `/openapi.json` üzerinden yayımlar; API ve web yanıt tiplerini üretilmiş ortak paketten alır. Sözleşme değişikliğinde `pnpm contracts:generate` ile tipleri yeniden üretin ve ikisini birlikte commit edin. `pnpm contracts:check` üretilmiş tiplerin belgeyle eşleşmesini denetler. Prisma şeması değiştiğinde yeni migration ekleyin; var olan migration'ı değiştirmeyin.

```sh
pnpm db:validate
pnpm contracts:check
pnpm typecheck
pnpm build
```

Kök betikleri çalışma alanındaki `packages/contracts`, `apps/api` ve `apps/web` paketlerini bağımlılık sırasıyla çalıştırır. Ortak paket sağlık, otel ve kararlı hata yanıt tiplerini sağlar.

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
