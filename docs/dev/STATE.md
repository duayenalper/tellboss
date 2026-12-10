# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G01 |
| **Durum** | `ready` (G01 yerel kabul GEÇ) |
| **Branch** | `g01-cafe-order` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G01 Cafe sepet / sipariş |
| **Sonraki paket** | G02 QR menü ve hizmet navigasyonu |

## Şimdi ne yapılıyor?

G01 yerel ürün kabulü tamam: Cafe misafir siparişi, ortak sepet, yayınlanmış katalog doğrulaması. Bkz. `docs/acceptance/G01.md`.

## Sıradaki somut adım

1. G01 değişikliklerini incele / CI doğrula.
2. G02: QR menüden otel hizmetlerine paket bazlı yönlendirme.
3. R1–R5 saha/satış insan onayı ve prod cookie domain / SameSite (guest↔api).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
