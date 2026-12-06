# Guest bağlam envanteri (P15)

Kaynak: kod + şema · 2026-12-06 · branch `cursor/p15-guest-otp-d5c4`

## Bugün ne var?

| Kavram | Durum | Kanıt |
| --- | --- | --- |
| `GuestSession` Prisma modeli | **Yok** | `schema.prisma` — yok |
| `GuestAccount` / OTP | **Var** (e-posta OTP + puan stub) | `GuestAccount` + ledger + `tb_guest` |
| Puan / damga | **Stub** | welcome + daily check-in + order COMPLETED |
| `loyalty` FeatureFlag | **Var** — Premium cafe+hotel | `packages/domain` entitlements |
| `VenueEvent` append log | **Var** (dilim 2) | `schema.prisma` + `EventsService` |
| QR bağlamı | **`?sp=<servicePointId>`** query | Guest Menu / Portal / Request / RoomService / Feedback |
| ServicePoint | `table` \| `counter` \| `room` | Sipariş / istek / oda servisi kilidi |
| Idempotency | Guest create order/request header/body key | Tekrar gönderimde çift kayıt yok |
| Staff session | Opaque cookie (ADR-004) | Misafirle karışmaz |

## Misafir yüzeyleri (apps/guest)

| Rota | Bağlam ihtiyacı |
| --- | --- |
| `/m/:slug` | Menü snapshot; opsiyonel `sp` (etiket / garson); **visit beacon** |
| `/m/:slug/feedback` | Opsiyonel `sp` |
| `/m/:slug/sadakat` | Premium `loyalty`; e-posta OTP (opsiyonel) |
| `/m/:slug/portal` | Premium hotel; `sp` room için oda servisi |
| `/m/:slug/request` | Plus+ hotel; `sp` zorunlu (oda) |
| `/m/:slug/room-service` | Premium hotel; `sp` room zorunlu |

Anonim kimlik: tarayıcıda kalıcı guest cookie **yok**; her ziyaret URL + `sp` ile.

## Olay omurgası (sadakat için)

| Olay | Domain sabiti | Üretiliyor mu? | Venue bağlı? |
| --- | --- | --- | --- |
| `order.created` / status | `VENUE_EVENTS` | **Evet** — `OrdersService` create/transition | Evet |
| `request.created` / geçişler | `VENUE_EVENTS` | **Evet** — `RequestsService` create/transition | Evet |
| `feedback.received` | `VENUE_EVENTS` | **Evet** — `FeedbackService.submitPublic` | Evet |
| `visit.opened` | `VENUE_EVENTS.VISIT_OPENED` | **Evet** — `POST …/visits` + MenuPage beacon | Evet |
| `loyalty.*` | — | Hayır | — |

Staff okuma: `GET /v1/venues/:venueId/events` (SessionGuard).

## Sınırlar (MVP dışı — korunacak)

- Misafir kart / POS / IAP yok
- Zorunlu misafir login yok (Plus/Premium sipariş hesapsız)
- Native guest app yok
- Loyalty CRM / puan marketi P15 ADR Accepted + flag sonrası

## Sonuç

P15 “GuestSession” bugün **örtük**: ServicePoint + idempotency. Dilim 2: olay isimleri + isteğe bağlı `visit.opened`. OTP `GuestAccount` sonra.
