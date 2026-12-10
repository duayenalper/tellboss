# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G02 |
| **Durum** | `ready` (G02 yerel kabul GEÇ) |
| **Branch** | `g02-guest-navigation` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G02 QR menü / otel hizmet navigasyonu |
| **Sonraki paket** | G03 otomatik departman yönlendirmesi |

## Şimdi ne yapılıyor?

G01 ve G02 yerel ürün kabulü tamam: Cafe misafir siparişi ve paket bazlı otel hizmet navigasyonu. Bkz. `docs/acceptance/G01.md`, `docs/acceptance/G02.md`.

## Sıradaki somut adım

1. G02 değişikliklerini incele / CI doğrula.
2. G03: otomatik departman yönlendirmesi ve personel kuyruğu.
3. R1–R5 saha/satış insan onayı ve prod cookie domain / SameSite (guest↔api).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
