# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | `P06` |
| **Durum** | `ready` |
| **Branch** | `cursor/platform-dev-core-d5c4` |
| **Son güncelleme** | 2026-12-06 (Europe/Istanbul) |
| **Önceki tamamlanan** | `P05` GEÇ (mühendislik; R1-STANDARD saha ayrı) |
| **Sonraki paket** | `P07` |

## Şimdi ne yapılıyor?

P05 kapandı (ingest + console/Resend notify + worker drain). Sırada **P06** Order domain.

## Sıradaki somut adım

1. Order Prisma şeması + domain transition testleri
2. Create/list API (Plus `ordering` entitlement)
3. Idempotency / concurrency koruması

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
