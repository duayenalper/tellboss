# ADR-007 — Guest session & Loyalty (P15)

- **Durum:** Accepted · 2026-12-06 (P15 GEÇ)
- **Bağımlılık:** P05–P14 satış/ops kanıtı

## Karar

1. **Bugünkü misafir kimliği örtük kalır:** QR `?sp=` (ServicePoint) + create-time idempotency. Prisma anonim `GuestSession` tablosu MVP’de zorunlu değil.
2. **`GuestAccount` (e-posta OTP)** sadakat için opsiyonel bağdır; Plus/Premium sipariş/istek **hesapsız** kalır (ürün kilidi). Cookie: `tb_guest` (staff `tb_session` ayrı).
3. **Loyalty** Venue-scoped olay bus’a oturur: en az `order.*`, `request.*`; sonra `visit.*`. Puan/damga hesapları Venue plan flag **`loyalty`** ile açılır — **Premium cafe + Premium hotel** (Standart/Plus: deny). Flag domain’de; puan motoru post-MVP.
4. **Ödeme yok:** sadakat ödülü = işletme içi (içerik / indirim kuponu stub); TellBoss misafirden tahsil etmez.
5. **Aynı Guest PWA** (`/m/:slug…`); store sarmalayıcı sonra. Native yok.

## Gerekçe

- Master plan: sadakat en sonda; aynı olay omurgası.
- Envanter: zorla anonim `GuestSession` tablosu P15’i şişirirdi; OTP hesabı yeterli.
- Billing≠feature disiplini loyalty için de geçerli: ticari abonelik ≠ puan motoru.

## Sonuç / dilimler (GEÇ)

| Dilim | İş | Durum |
| --- | --- | --- |
| 1 | Envanter + ADR taslağı | GEÇ |
| 2 | `VENUE_EVENTS` + `visit` log (`VenueEvent`) | GEÇ |
| 3 | `loyalty` FeatureFlag + Premium matrisi | GEÇ |
| 4 | GuestAccount e-posta OTP + güvenlik notları | GEÇ |

Post-MVP: Order/request emit + `/sadakat` UI + **puan/damga stub** (welcome / check-in / order COMPLETED) yapıldı. Tam CRM sonra. `feedback.received` emit hâlâ opsiyonel.

## Reddedilenler

- Misafir zorunlu login
- App Store IAP / misafir abonelik
- Venue-dışı global sadakat marketi v1

## İlgili

- Envanter: `docs/architecture/GUEST-SESSION-INVENTORY.md`
- OTP güvenlik: `docs/architecture/GUEST-OTP-SECURITY.md`
- Canon: `docs/TELLBOSS.md` §9.5 / §16
- Auth staff: ADR-004 (ayrı yüzey)
