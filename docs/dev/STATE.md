# TellBoss geliştirme durumu (HAFIZA)

> Agent her turda bu dosyayı okur. İnsan/`sıradaki adıma geç` burayı ilerletir.

| Alan | Değer |
| --- | --- |
| **Aktif paket** | `P02` |
| **Durum** | `in_progress` |
| **Branch** | `cursor/platform-dev-core-d5c4` |
| **Son güncelleme** | 2026-12-06 (Europe/Istanbul) |
| **Önceki tamamlanan** | `P01` GEÇ |
| **Sonraki paket** | `P03` |

## Şimdi ne yapılıyor?

P02 dilim 2: opaque session + invite + founder seed + tenant isolation test (CI PG).

## Sıradaki somut adım

1. CI’da migrate + tenant.isolation.spec yeşil teyit
2. Downgrade notunu acceptance’ta kapat (matrix deny)
3. P02 GEÇ → P03 catalog/.menu import

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`

## Blokörler

- Local Docker yok; isolation testleri CI’da koşar
