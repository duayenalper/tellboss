# TellBoss — Kapsam, mimari ve teknoloji

**Tam anlatım:** [`TELLBOSS.md`](TELLBOSS.md)  
**Bağlayıcı master plan:** [`architecture/MASTER-PLAN.md`](architecture/MASTER-PLAN.md)  
**Geliştirme hafızası:** [`dev/STATE.md`](dev/STATE.md) · komut: `sıradaki adıma geç` → [`dev/advance.md`](dev/advance.md)  
Bu dosya teknik özet. Çelişkide TELLBOSS + MASTER-PLAN + `site.ts` esas.

---

## 1. Ürün kapsamı (sabit)

### Hedef kitle
- **Kafe / restoran** (yiyecek-içecek)
- **Otel / apart otel** (konaklama)

Portföy dikeyi şimdi genişletilmez (spa, coworking vb. aynı ilkellerle sonra).

### Üç paket

| Plan | Kafe | Otel | Altyapı modu |
| --- | --- | --- | --- |
| **Standart** (ücretsiz) | Masa QR · menü-only · basit istek/şikayet → mail | Oda QR · menü-only · basit istek → mail | CDN snapshot · API yazma yok |
| **Plus** | Masa veya kasa/POS QR sipariş · kod · canlı tahta | Oda istek kataloğu · departman kuyruğu (açık→işlemde→çözüldü) | Guest PWA + API + Operator |
| **Premium** | Sold-out, günün fırsatı, garson/hesap, sezon menü, masa etiketleri, tam marka, TR/EN | Misafir portalı + oda servisi (+ Plus kuyruk) | Aynı yüzey · feature flag |

### Kapsamda
- Menü dijitalleştirme (PDF → kart menü) + yayın
- Menü-only QR
- İstek / şikayet (Standart: mail · Plus+: kuyruk)
- Kafe sipariş + mutfak tahtası
- Otel oda istekleri + departman paneli
- Premium portal / vitrin / i18n
- İşletme abonelik tahsilatı (web)
- İleride: misafir sadakat (**TellBoss Guest**) — aynı platform

### Kapsam dışı (şimdi)
- Misafir kart / gateway ödemesi
- Self-serve yayın paneli (TellBoss kurar — söz değişene kadar)
- Zorunlu misafir native app
- POS / stok ERP / marketplace
- Klinik kayıt, zincir sadakat marketi
- Kafe/otel dışı dikey satış vaadi

### Tek cümle ürün
Ücretsiz kart menü → hesapsız QR operasyon; tahsilat işletmede; üyelik yok.

---

## 2. Platform modeli

**TellBoss Platform** = çok kiracılı **Venue OS**.

| Yüzey | Rol |
| --- | --- |
| **Menu** | Standart · statik katalog + QR |
| **Ops** | Plus / Premium · sipariş, istek, tahta, portal, vitrin |
| **Guest** | Sonra · kimlik + sadakat (PWA → isteğe store) |

**Değişmez kurallar**
1. Misafir girişi = URL/PWA (`/m/{venueSlug}` veya `{slug}.tellboss.app`).
2. Standart yazmasız (CDN); Plus/Premium aynı Guest kabuğu + API.
3. Misafir ödemesi yok; TellBoss geliri = işletme aboneliği.
4. Özellikler **plan feature flag** ile açılır; dikey = `cafe` | `hotel`.
5. Sadakat, anonim oturuma hesap bağlayarak eklenir — yeniden yazım yok.

---

## 3. Mantıksal mimari

```
                    ┌──────────────────────┐
                    │  Marketing (statik)  │
                    │  + /menu-araci       │
                    └──────────┬───────────┘
                               │ lead / kurulum
         ┌─────────────────────┴─────────────────────┐
         │                 Edge / CDN                 │
         │  Standart menu snapshots · media assets    │
         └─────────────────────┬─────────────────────┘
                               │
              ┌────────────────┴────────────────┐
              │         Guest PWA               │
              │  menü · sipariş · istek · portal│
              │  (sonra sadakat)                │
              └────────────────┬────────────────┘
                               │ HTTPS + WS
              ┌────────────────┴────────────────┐
              │         Platform API            │
              │  tenants · catalog · orders     │
              │  requests · flags · billing     │
              │  auth · realtime · jobs         │
              └────────────┬─────────────────────┘
                 ┌─────────┴─────────┐
                 │  Operator Console │
                 │  (web → PWA)      │
                 └─────────┬─────────┘
                           │
              ┌────────────┴────────────┐
              │ Postgres · Object store │
              │ Queue / realtime bus    │
              └─────────────────────────┘
```

### Kiracı omurgası
- **Organization** — abonelik / fatura
- **Venue** — `slug`, `vertical` (cafe|hotel), `plan`, marka, TZ
- **StaffUser** + roller (owner, kitchen, housekeeping, frontdesk, …)
- **GuestSession** — QR bağlamı (masa no / oda no)
- **GuestAccount** — sonra (OTP)

### Alan modülleri
| Modül | Varlıklar | Plan |
| --- | --- | --- |
| Catalog | Category, Subcategory, Item, Media, MenuSnapshot | Hepsi |
| Ordering | Order, OrderLine, publicOrderCode, status | Plus+ (kafe / oda servisi) |
| Requests | ServiceRequest, RequestCatalogItem, Department, events | Standart: mail köprüsü · Plus+: kuyruk |
| Vitrine / Portal | Deal, CallWaiter, SeasonMenu, TableLabel, i18n | Premium |
| Billing | Subscription, Invoice webhook | Plus/Premium |
| Loyalty | Membership, Points/Stamp, Reward | Sonra |

### İstek / şikayet (net)
- **Standart:** Guest form → e-posta (işletme); platformda kalıcı kuyruk yok veya sadece log.
- **Plus+:** ServiceRequest + departman yönlendirme + durum makinesi (açık → işlemde → çözüldü). Otel oda kataloğu birincil; genel şikayet aynı modül.

---

## 4. Teknoloji stack (kilitli)

| Katman | Seçim | Gerekçe |
| --- | --- | --- |
| Dil | **TypeScript** (uçtan uca) | Tek dil, paylaşılan tipler |
| Marketing + menü aracı | **Vite + React 19** (`apps/marketing`, bugün `web/`) | Zaten canlı |
| Guest PWA | **Vite + React 19 + react-router** + PWA (vite-plugin-pwa) | QR = tarayıcı; sonra sadakat aynı app |
| Operator Console | **Vite + React 19** (+ sonra PWA) | Tablet tahta; native ertele |
| API | **NestJS 11** | Modül sınırları, auth, WS gateway, Swagger |
| ORM | **Prisma** | Şema-first, migration |
| DB | **PostgreSQL** (Neon veya eşdeğeri) | Multi-tenant ilişkisel |
| Auth (staff) | **JWT** (Nest) + httpOnly cookie veya bearer; magic link aşama 2 | Basit B2B |
| Auth (guest) | Anonim session id (cookie) → sonra OTP | Sadakate açık |
| Realtime | **SSE + ~12s poll** (MVP); Socket.IO hedef (ADR-005) | Tahta / kuyruk |
| Object / media | **Cloudflare R2** (S3 API) | Menü görselleri |
| Standart menü yayın | **R2 + Cloudflare CDN** (`menu.json` snapshot) | Yazmasız ücretsiz katman |
| Jobs / e-posta | Nest queue (**BullMQ + Redis**) veya önce senkron + provider (Resend) | İstek→mail, snapshot publish |
| Abonelik | **iyzico** (TR birincil) veya Stripe | Web checkout |
| Hosting API | Railway / Fly / Render (tek Nest servisi) | Basit ops |
| Hosting frontends | Cloudflare Pages | Marketing + Guest + Operator |
| Monorepo | **pnpm workspaces** (+ isteğe Turborepo) | Paylaşılan `packages/domain` |
| CI | GitHub Actions | lint, typecheck, test, deploy |
| Gözlem | Yapısal log + Sentry (sonra) | — |

**Kullanılmayan (şimdi):** misafir native zorunluluğu, GraphQL, Kubernetes, mikroservis parçalama, App Store IAP.

### Repo hedef düzeni

```
apps/
  marketing/     # mevcut web/ taşınır (pazarlama + menu-araci)
  guest/         # /m/:slug PWA
  operator/      # panel + tahta
  api/           # NestJS Platform API (yeni domain; eski backend referans)
packages/
  domain/        # paylaşılan tipler, status enum, feature flags
  menu-core/     # parse/schema (web/src/lib menü mantığı buraya)
docs/
  ARCHITECTURE.md
```

Eski `backend/` ve `mobile-app/`: **dondurulmuş referans**. Yeni API’ye şema kopyalanmaz; Request fikri yeniden modellenir.

---

## 5. Nasıl yapacağız (yapım sırası)

### Faz 0 — İskelet
- pnpm monorepo · `packages/domain` (PlanId, FeatureFlag, OrderStatus, RequestStatus)
- `apps/api` boş Nest + Prisma: Organization, Venue, StaffUser
- Feature flag çözümleyici: `venue.plan → flags`

### Faz 1 — Menu (Standart)
- Catalog şeması + MenuSnapshot publish → R2
- Guest: salt okunur menü UI (mevcut `MenuGuestPreview` evrimi)
- Marketing `menu-araci` → snapshot üreticiye bağlanır (kurulum hâlâ manuel/TellBoss)
- QR → Guest URL

### Faz 2 — Ops kafe (Plus)
- Order API + `publicOrderCode` + durum makinesi
- Guest sipariş akışı (masa / kasa bağlamı)
- Operator canlı tahta (WS)
- Staff auth

### Faz 3 — Ops otel (Plus)
- RequestCatalog + ServiceRequest + Department
- Guest oda istek UI
- Operator departman kuyruğu
- Standart istek→mail köprüsü (Resend)

### Faz 4 — Premium
- Flags: portal shell, room service (Order reuse), sold-out, deal, call waiter, season menu, table labels, TR/EN
- Marka teması (Venue branding tokens)

### Faz 5 — Billing
- iyzico abonelik · plan değişimi · flag güncelleme
- Fatura / iptal webhooks

### Faz 6 — Guest sadakat (geliştirilebilir uç)
- GuestAccount OTP
- Visit olayları (order.completed, request.opened)
- Stamp/points + reward
- PWA push; native sarmalayıcı isteğe

**Self-serve yayın** bilinçli olarak Faz 5 sonrası veya ayrı karar.

---

## 6. Geliştirilebilirlik (extensibility)

1. **Feature flags** — yeni yetenek = flag + UI kapısı; dikey çatlatma yok.
2. **Vertical adapters** — `cafe` / `hotel` sadece varsayılan katalog ve etiket; çekirdek modüller ortak.
3. **Event log** — `order.*`, `request.*`, `visit.*` → sadakat ve analitikkook.
4. **Snapshot fallback** — API down olsa Guest menüyü CDN’den okur.
5. **App shells** — Guest ve Operator ayrı deploy; domain paketinde sözleşme paylaşır.
6. **Yeni dikey** (ileride) — yeni Venue vertical + kopya; şema fork yok.

---

## 7. Ortam ve maliyet ilkesi

| Ortam | Ne |
| --- | --- |
| Standart müşteri | Yalnız CDN + marketing · API maliyeti ≈ 0 |
| Plus/Premium | API + DB + WS + R2 |
| Dev | Docker Postgres veya Neon branch · local Nest · Vite |

Sırlar: `.env` / host secret; asla client bundle’a private key yok. Menü aracı yeni anahtarsız `tellboss-menu-package/v1` taşıma paketini indirir; ops/founder import mevcut menü doğrulamasından geçerek taslak oluşturur. Yayın yetkileri değişmez. Eski sealed paketler için özel anahtar yalnızca ops ortamında kullanılır.

---

## 8. Başarı ölçütleri

- Bir Venue = bir slug; plan yükseltince özellik açılır.
- Standart menü API’siz çalışır.
- Plus kafe: tarama → kod → tahtada görünür.
- Plus otel: istek → doğru departman → durum güncellenir.
- İstek/şikayet Standart’ta mail, Plus’ta kuyruk — çelişki yok.
- Sadakat eklendiğinde Order/Request şeması kırılmaz.

---

## 9. Karar özeti

| Soru | Cevap |
| --- | --- |
| Ne kuruyoruz? | TellBoss Platform (Venue OS) |
| Kim için? | Kafe/restoran + otel/apart |
| Stack? | TS · React/Vite · Nest · Prisma · Postgres · R2/CDN · WS · iyzico |
| Sıfırdan mı? | Domain/API/Guest/Operator yeşil alan; marketing korunur; eski backend/mobile referans |
| Şikayet/istek? | Evet — Standart mail, Plus+ departman kuyruğu |
| Sonra? | TellBoss Guest (sadakat) aynı olay omurgasında |
