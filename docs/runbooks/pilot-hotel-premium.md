# Runbook — Hotel Premium pilot (P11)

## Amaç

Premium hotel venue ile portal + oda servisi (`room_service`) + oda isteklerinin hâlâ çalıştığını doğrulamak.

## Önkoşul

- Postgres + migrate
- `pnpm install`

## Seed

```bash
pnpm --filter @tellboss/api exec prisma migrate deploy
pnpm --filter @tellboss/api seed:pilot-hotel-premium
```

| Env | Default |
| --- | --- |
| `PILOT_PREMIUM_HOTEL_SLUG` | `pilot-otel-premium` |
| `PILOT_PREMIUM_HOTEL_OWNER_EMAIL` | `hotel-premium@tellboss.local` |
| `PILOT_PREMIUM_HOTEL_OWNER_PASSWORD` | `hotel-premium-12chars` |

## Smoke

```bash
pnpm --filter @tellboss/api smoke:pilot-hotel-premium
```

Beklenen: lobby deny, `idempotentRoomService`, `boardVisible`, `transitionOk`, `roomRequestStillWorks`.

## Manuel checklist

1. [ ] Guest `/m/pilot-otel-premium/portal` hub
2. [ ] Portal → request + menü linkleri
3. [ ] Oda QR `?sp=` ile room_service sipariş (API)
4. [ ] Operator board oda servisi siparişini görür
5. [ ] Plus hotel smoke hâlâ yeşil

## Bilinen kusurlar (blokör değil)

| Madde | Not |
| --- | --- |
| Misafir oda-servisi sepet UI | Sonraki P11 dilim |
| `publicOrderCode` / `paymentLabel` | Schema dilimi sonra |
| Guest portal marka/i18n | Premium cafe/otel marka P11–P12 |

## Blokör kararı

Entitlement kırığı veya migrate fail blokör. UI eksikleri saha pilotunu engellemez.
