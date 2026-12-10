# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G03 |
| **Durum** | `ready` (G03 yerel kabul GEÇ) |
| **Branch** | `g03-department-routing` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G03 otomatik departman yönlendirmesi |
| **Sonraki paket** | G04 müşteriye özel sipariş kodu |

## Şimdi ne yapılıyor?

G01–G03 yerel ürün kabulü tamam: Cafe misafir siparişi, otel hizmet navigasyonu ve otomatik departman ataması. Bkz. `docs/acceptance/G01.md`, `docs/acceptance/G02.md`, `docs/acceptance/G03.md`.

## Sıradaki somut adım

1. G03 değişikliklerini incele / CI doğrula.
2. G04: müşteriye özel sipariş kodu.
3. R1–R5 saha/satış insan onayı ve prod cookie domain / SameSite (guest↔api).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
