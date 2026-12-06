# TellBoss geliştirme durumu (HAFIZA)

> Agent her turda bu dosyayı okur. İnsan/`sıradaki adıma geç` burayı ilerletir.

| Alan | Değer |
| --- | --- |
| **Aktif paket** | `P02` |
| **Durum** | `ready` |
| **Branch** | `cursor/platform-dev-core-d5c4` |
| **Son güncelleme** | 2026-12-06 (Europe/Istanbul) |
| **Önceki tamamlanan** | `P01` GEÇ (CI teyit push sonrası) |
| **Sonraki paket** | `P02` tenant/staff/plan |

## Şimdi ne yapılıyor?

P01 kapandı. Sırada **P02** — Organization/Venue, membership, session, entitlement matrix.

## Sıradaki somut adım

1. `docs/acceptance/P02.md` aç
2. Prisma şema iskeleti: Organization, Venue, StaffUser, Session, PlanAssignment
3. NestJS’e geçiş veya P01 http iskeleti üzerine auth/tenant modülleri (master: Nest P02)
4. Cross-tenant negatif test iskeleti

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`

## Blokörler

- Cloud hesapları yok (P02 local PG/CI service ile)
- Node 22 pin
