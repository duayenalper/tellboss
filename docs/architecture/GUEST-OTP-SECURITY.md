# Guest OTP güvenlik notları (P15 dilim 4)

ADR-007 · 2026-12-06 · branch `cursor/p15-guest-otp-d5c4`

## Amaç

Opsiyonel sadakat bağlama (`GuestAccount`). **Sipariş / istek / menü OTP gerektirmez.**

## Kontroller

| Kontrol | Uygulama |
| --- | --- |
| Feature gate | Yalnızca `loyalty` (Premium) |
| OTP format | 6 haneli; `venueId+email+code` ile SHA-256 hash |
| TTL | 10 dk; tüketilince `consumedAt` |
| Deneme | Max 5 / challenge → `otp_locked` |
| Rate limit | 5 istek / email+venue+IP / 15 dk |
| Session | Opaque `tb_guest` cookie (httpOnly, SameSite=lax); staff `tb_session` ile ayrı |
| Mail | Aynı `MAIL_TRANSPORT` (console / Resend); kod plaintext yalnız mail gövdesinde |
| Scope | Hesap **Venue-scoped** (`@@unique([venueId, email])`) — global misafir kimliği yok |

## Bilinçli sınırlar (MVP)

- SMS OTP yok (e-posta)
- Device binding / refresh token rotasyonu yok
- Puan motoru yok — yalnız kimlik bağlama
- Guest UI `/sadakat` sayfası sonraki dilim
- Order/request create path’leri guest session okumaz

## Tehdit notları

- Enumerate: request yanıtı her zaman `{ ok: true }` (email varlık sızıntısı azaltılır — mevcut davranışı)
- Brute-force: attempts + rate limit; production’da edge rate limit önerilir
- Cookie CSRF: SameSite=lax; state-changing guest OTP yalnızca public loyalty yolları
