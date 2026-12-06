# TellBoss geliştirme durumu (HAFIZA)

> Agent her turda bu dosyayı okur. İnsan/`sıradaki adıma geç` burayı ilerletir.

| Alan | Değer |
| --- | --- |
| **Aktif paket** | `P01` |
| **Durum** | `in_progress` |
| **Branch** | `cursor/platform-dev-core-d5c4` |
| **Son güncelleme** | 2026-12-06 (Europe/Istanbul) |
| **Önceki tamamlanan** | `P00` GEÇ |
| **Sonraki paket** | `P02` |

## Şimdi ne yapılıyor?

P01 — workspace iskeleti ayakta; kalan: compose smoke, kök README, secret checklist.

## Sıradaki somut adım

1. `docker compose up -d` + PG health
2. Kök `README.md` (clone → status → api → web)
3. `docs/runbooks/secrets-checklist.md`
4. P01 acceptance GEÇ → P02

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`

## Blokörler

- Node 22 pin (24 sonra)
- Cloud hesapları yok (local devam)
