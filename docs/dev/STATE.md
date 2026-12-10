# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G04 |
| **Durum** | `ready` (G04 yerel kabul GEÇ) |
| **Branch** | `g04-public-order-code` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G04 müşteriye özel sipariş kodu |
| **Sonraki paket** | G05 geri bildirim yönetim paneli |

## Şimdi ne yapılıyor?

G01–G04 yerel ürün kabulü tamam: Cafe misafir siparişi, otel hizmet navigasyonu, departman ataması ve kalıcı müşteri sipariş kodu. Bkz. `docs/acceptance/G01.md`–`docs/acceptance/G04.md`.

## Sıradaki somut adım

1. G04 değişikliklerini incele / CI doğrula.
2. G05: geri bildirim yönetim paneli.
3. R1–R5 saha/satış insan onayı ve prod cookie domain / SameSite (guest↔api).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
