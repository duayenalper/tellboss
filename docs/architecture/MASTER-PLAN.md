# TellBoss Platform — Nihai Mimari Karar ve Geliştirme Master Planı

Sürüm: 1.0 · 6 Aralık 2026  
Durum: Bağlayıcı teknik karar / geliştirme spesifikasyonu  
Ürün sahibi: Abdullah Alper Baş  
Kapsam: Cafe + Hotel; Standart → Plus → Premium → ileride Guest.

Bu belge bağlayıcıdır. Çalışma ritmi: `docs/dev/STATE.md` + `docs/dev/advance.md`. Ürün kanonu: `docs/TELLBOSS.md`.

## 0. Yönetici kararı

TypeScript, REST/OpenAPI, PostgreSQL merkezli **modüler monolit**, iki React PWA, düşük maliyetli statik yayın. Marketing + menü aracı korunur. Eski şikâyet prototipinden bağımsız platform.

Başlangıç: tek API instance, tek PG, Cloudflare Pages/R2, realtime (MVP: SSE+poll; hedef Socket.IO — ADR-005), transactional outbox, insan kontrollü yayın. Redis / mikroservis / K8s / native / self-serve yayın / misafir ödemesi **yok**. İlk satış: Standart yayın + Plus kafe pilotu; otel hemen ardından. Abonelik önce operatör kontrollü; otomatik tahsilat pilot sonrası.

## 1. Değişmez ürün sözleşmesi

- Yalnız cafe + hotel. Organization → bir/çok Venue.
- Tek Venue = kalıcı slug + kalıcı QR ailesi; plan yükseltmek QR değiştirmez.
- Standart: kategori→alt kategori→ürün; salt okunur; mail feedback; kuyruk yok.
- Plus cafe: masa/kasa sipariş, kod, tahta. Plus hotel: oda istek, departman kuyruğu. Ücretlide genel Request kuyruğu.
- Premium hotel: portal + oda servisi. Premium cafe: vitrin, sold-out, deal, garson/hesap, sezon, etiket, marka, TR/EN.
- Misafir hesabı, kart, POS, ERP, self-serve yayın MVP dışı.
- Personel hesabı var; kamuya açık kayıt yok. Kurucu davet/kurulum.
- Sadakat sonra; aynı Venue/olay sözleşmesi. Marketing rotaları korunur.

## 2. Kilit stack

| Alan | Karar |
| --- | --- |
| Dil | TypeScript strict, Node 24 LTS (P00: ortamda 22 görüldü → P01 sabitle) |
| Paket | pnpm workspace + lockfile |
| Marketing | Mevcut React 19/Vite, GitHub Pages |
| Guest/Operator | React 19 + Vite + RR + TanStack Query |
| Stil | Mevcut tokenlar; Tailwind + Radix |
| Form | RHF + Zod |
| PWA | vite-plugin-pwa |
| API | NestJS 11, Express, REST /v1, OpenAPI |
| DB | PostgreSQL 17 (veya desteklenen güncel) + Prisma Migrate |
| Realtime | SSE + HTTP poll (MVP); Socket.IO + resync hedef (ADR-005) |
| Jobs | PG transactional outbox + polling worker |
| Medya | Cloudflare R2 |
| Host FE | Cloudflare Pages |
| Feedback | Worker + Resend |
| Host API | Railway always-on (+ PG), AB bölgesi |
| Auth | Davet, Argon2id, opaque session cookie |
| Test | Vitest / Nest Jest / gerçek PG / Playwright |
| Billing | Manuel → sonra iyzico hosted + webhook |

## 3. Elenecekler (özet)

Mikroservis, Next zorunluluğu, Firebase, BullMQ+Redis (ilk aşama), Expo native, GraphQL, ücretsiz sleeping backend — master gerekçeler §3 (orijinal plan). Öncelik: güvenilir işletim → tek kişi bakım → satış hızı → maliyet → taşınabilirlik.

## 4. Dağıtım

Marketing mevcut. Öneri hostlar: `guest.tellboss.app`, `operator.tellboss.app`, `api.tellboss.app`, `media.tellboss.app`. Guest: `/m/:slug` + opaque QR bağlam id. Standart menü CDN; API yalnız canlı özellikler. Staging/prod ayrı DB/secret. Tek instance HA değil → restore tatbikatı şart.

## 5. Depo sınırları

```
web/                 # marketing — ilk aşamada taşınma
apps/guest|operator|api|feedback-worker/
packages/menu-core|contracts|ui|domain|config/
ops/ docs/adr|architecture|runbooks|acceptance|dev/
backend/ mobile-app/ # dondurulmuş
```

Modüller API içinde: identity, organizations, venues, entitlements, catalog, publishing, qr, guest-sessions, orders, requests, notifications, realtime, audit, billing, premium.

## 6–13. Domain / publish / order / REST / UI / ops / bütçe

Ayrıntı: `docs/TELLBOSS.md` + bu planın orijinal uzun metni (karar oturumu). Özet invariants:

- Fiyat minor integer; UTC sakla; Venue TZ göster.
- Order: RECEIVED→PREPARING→READY→COMPLETED (+ CANCELLED).
- Request: OPEN→IN_PROGRESS→RESOLVED (+ CANCELLED).
- Idempotency-Key; optimistic version; outbox at-least-once.
- Tenant context zorunlu; RLS ikinci savunma (P00 spike).
- Standart publish: immutable snapshot + manifest; API kapalı menü çalışır.

## 14. Paketler

Bkz. `docs/dev/PACKAGES.md`. Kapı: `docs/acceptance/Pxx.md`.

## 15–16. Takvim / kabul

Satış: Standard=P05, Plus cafe=P08, Plus hotel=P10, Premium=P11/12, billing=P13. Kabul matrisi K01–K18 master plan §16.

## 17. AI disiplini

AGENTS.md + STATE + acceptance + ADR. Bir PR bir amaç. “sıradaki adıma geç” = advance protokolü.

## 18. Riskler

Kurulum zaman maliyeti; tenant karışması; sipariş kaybı; QR≠kimlik; CDN/DB non-atomic; billing≠feature; ücretsiz host reliability.

## 19. Kaynaklar

Node LTS, Nest gateways, Cloudflare pricing, Render free limits, iyzico subscription/webhook — P00’da yeniden doğrula.
