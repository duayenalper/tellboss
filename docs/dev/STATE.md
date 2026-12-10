# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G08 |
| **Durum** | `ready` (G08 yerel ürün kabulü GEÇ; saha/üretim kapıları açık) |
| **Branch** | `test-round2-01-standard-qr` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G08 genel regresyon ve uçtan uca ürün kabulü |
| **Sonraki somut test** | 02 — Marketing ve menü oluşturma aracı |

## Şimdi ne yapılıyor?

G01–G08 yerel ürün kabulü tamam: Cafe siparişi, Hotel hizmetleri, departman, sipariş kodu, geri bildirim, çift dilli içerik, marka ve genel regresyon. Bkz. `docs/acceptance/G01.md`–`docs/acceptance/G08.md`.

## Sıradaki somut adım

1. G08 sonrası teknik hazırlık tamamlandı: [PREFLIGHT](../acceptance/PREFLIGHT.md).
2. Yeni test turu 01 — [Standart QR menü](../acceptance/ROUND2-01.md) 19/19 GEÇ; 34 ekran görüntüsü. Sıradaki 02 — Marketing ve menü oluşturma aracı (adım adım).
3. R1–R5 işletme/saha insan onayları; gerçek posta/CDN, üretim cookie domain/SameSite ve yayın koşullarını ayrı doğrula.
4. İzinsiz üretim deployment yapma. Mevcut yerel testler `scripts/prove-product-regression.sh --local-demo` ile tekrar çalıştırılabilir.

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
