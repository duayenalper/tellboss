# ADR-007 — Guest session & Loyalty (P15)

- **Durum:** Proposed · 2026-12-06 (P15 dilim 4 — OTP omurgası)
- **Bağımlılık:** P05–P14 satış/ops kanıtı

## Karar

1. **Bugünkü misafir kimliği örtük kalır:** QR `?sp=` (ServicePoint) + create-time idempotency. Prisma anonim `GuestSession` tablosu MVP’de zorunlu değil.
2. **`GuestAccount` (e-posta OTP)** sadakat için opsiyonel bağdır; Plus/Premium sipariş/istek **hesapsız** kalır (ürün kilidi). Cookie: `tb_guest` (staff `tb_session` ayrı).
3. **Loyalty** Venue-scoped olay bus’a oturur: en az `order.*`, `request.*`; sonra `visit.*`. Puan/damga hesapları Venue plan flag **`loyalty`** ile açılır — **Premium cafe + Premium hotel** (Standart/Plus: deny). Flag domain’de; puan motoru henüz yok.
4. **Ödeme yok:** sadakat ödülü = işletme içi (içerik / indirim kuponu stub); TellBoss misafirden tahsil etmez.
5. **Aynı Guest PWA** (`/m/:slug…`); store sarmalayıcı sonra. Native yok.

## Gerekçe

- Master plan: sadakat en sonda; aynı olay omurgası.
- Envanter: `GuestSession` modeli yok; zorla tablo eklemek P15’i şişirir.
- Billing≠feature disiplini loyalty için de geçerli: ticari abonelik ≠ puan motoru.

## Sonuç / sonraki dilimler

| Dilim | İş |
| --- | --- |
| 1 | Envanter + ADR taslağı |
| 2 | Event isimleri sabitle (`VENUE_EVENTS`) + `visit` opsiyonel log (`VenueEvent`) |
| 3 | `loyalty` FeatureFlag + Premium plan matrisi |
| 4 (bu) | GuestAccount e-posta OTP omurgası + güvenlik notları |

Dilim 2 notu: append-only `VenueEvent` + public visit beacon; order/request yazıcıları henüz emit etmiyor.  
Dilim 3 notu: `loyalty` yalnızca Premium; billing≠feature — OrgSubscription loyalty açmaz.  
Dilim 4 notu: güvenlik → `docs/architecture/GUEST-OTP-SECURITY.md`; UI/puan sonra.

## Reddedilenler

- Misafir zorunlu login
- App Store IAP / misafir abonelik
- Venue-dışı global sadakat marketi v1

## İlgili

- Envanter: `docs/architecture/GUEST-SESSION-INVENTORY.md`
- Canon: `docs/TELLBOSS.md` §9.5 / §16
- Auth staff: ADR-004 (ayrı yüzey)
