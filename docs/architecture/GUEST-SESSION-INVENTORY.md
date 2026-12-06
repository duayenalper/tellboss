# Guest bağlam envanteri (P15 dilim 1)

Kaynak: kod + şema · 2026-12-06 · branch `cursor/p13-billing-sync-d5c4`

## Bugün ne var?

| Kavram | Durum | Kanıt |
| --- | --- | --- |
| `GuestSession` Prisma modeli | **Yok** | `schema.prisma` — yok |
| `GuestAccount` / OTP | **Yok** | — |
| `loyalty` FeatureFlag | **Yok** (rezerve; TELLBOSS notu) | `packages/domain` entitlements |
| QR bağlamı | **`?sp=<servicePointId>`** query | Guest Menu / Portal / Request / RoomService / Feedback |
| ServicePoint | `table` \| `counter` \| `room` | Sipariş / istek / oda servisi kilidi |
| Idempotency | Guest create order/request header/body key | Tekrar gönderimde çift kayıt yok |
| Staff session | Opaque cookie (ADR-004) | Misafirle karışmaz |

## Misafir yüzeyleri (apps/guest)

| Rota | Bağlam ihtiyacı |
| --- | --- |
| `/m/:slug` | Menü snapshot; opsiyonel `sp` (etiket / garson) |
| `/m/:slug/feedback` | Opsiyonel `sp` |
| `/m/:slug/portal` | Premium hotel; `sp` room için oda servisi |
| `/m/:slug/request` | Plus+ hotel; `sp` zorunlu (oda) |
| `/m/:slug/room-service` | Premium hotel; `sp` room zorunlu |

Anonim kimlik: tarayıcıda kalıcı guest cookie **yok**; her ziyaret URL + `sp` ile.

## Olay omurgası (sadakat için hazır hammaddeler)

| Olay adayı | Bugün üretiliyor mu? | Venue bağlı? |
| --- | --- | --- |
| `order.created` / status geçişleri | Evet (`VenueOrder`) | Evet |
| `request.created` / geçişler | Evet (`VenueRequest`) | Evet |
| `feedback.received` | Evet | Evet |
| `visit.opened` (QR tarama) | Hayır — log yok | — |
| `loyalty.*` | Hayır | — |

## Sınırlar (MVP dışı — korunacak)

- Misafir kart / POS / IAP yok
- Zorunlu misafir login yok (Plus/Premium sipariş hesapsız)
- Native guest app yok
- Loyalty CRM / puan marketi P15 ADR sonrası

## Sonuç

P15 “GuestSession” bugün **örtük**: ServicePoint + idempotency. İlk sadakat dilimi önce olay sözleşmesi + isteğe bağlı anonim cookie; OTP `GuestAccount` sonra.
