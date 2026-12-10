# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | G07 |
| **Durum** | `ready` (G07 yerel kabul GEÇ) |
| **Branch** | `g07-branding-guest` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | G07 marka kişiselleştirme ve kalan arayüz etiketleri |
| **Sonraki paket** | G08 genel regresyon ve uçtan uca ürün kabulü |

## Şimdi ne yapılıyor?

G01–G07 yerel ürün kabulü tamam: Cafe misafir siparişi, otel hizmet navigasyonu, departman ataması, müşteri sipariş kodu, geri bildirim paneli, çift dilli menü ve marka kişiselleştirme. Bkz. `docs/acceptance/G01.md`–`docs/acceptance/G07.md`.

## Sıradaki somut adım

1. G07 değişikliklerini incele / CI doğrula.
2. G08: tüm ürün akışlarının genel regresyonu, pilot smoke ve uçtan uca kabul.
3. R1–R5 saha/satış insan onayı ve prod cookie domain / SameSite (guest↔api).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
