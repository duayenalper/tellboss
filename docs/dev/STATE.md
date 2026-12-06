# TellBoss geliştirme durumu (HAFIZA)

> Agent her turda bu dosyayı okur. İnsan/`sıradaki adıma geç` burayı ilerletir.

| Alan | Değer |
| --- | --- |
| **Aktif paket** | `P02` |
| **Durum** | `in_progress` |
| **Branch** | `cursor/platform-dev-core-d5c4` |
| **Son güncelleme** | 2026-12-06 (Europe/Istanbul) |
| **Önceki tamamlanan** | `P01` GEÇ |
| **Sonraki paket** | `P03` (P02 kapısından sonra) |

## Şimdi ne yapılıyor?

P02 dilim 1: Nest bootstrap + Prisma tenant şeması + entitlement matrisi testleri.

## Sıradaki somut adım

1. Staff invite + opaque session (login/logout)
2. Founder onboarding CLI/seed (org+venue+plan)
3. Cross-tenant integration test (CI PG)
4. Session revocation + downgrade smoke
5. P02 GEÇ → P03

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`

## Blokörler

- Agent’ta Docker yok; migrate/ready CI PG service ile
