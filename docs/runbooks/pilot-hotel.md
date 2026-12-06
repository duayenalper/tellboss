# Runbook — Hotel Plus saha / sertleştirme (P10 / R3-PLUS)

## Amaç

Plus hotel venue ile menü yayın → oda QR → request → operator queue zincirini doğrulamak. Cafe Plus (P08) ile birlikte **R3-PLUS** kod kapısı.

## Önkoşul

- Postgres + migrate
- `pnpm install`

## Seed

```bash
pnpm --filter @tellboss/api exec prisma migrate deploy
pnpm --filter @tellboss/api seed:pilot-hotel
```

| Env | Default |
| --- | --- |
| `PILOT_HOTEL_SLUG` | `pilot-otel` |
| `PILOT_HOTEL_OWNER_EMAIL` | `hotel-pilot@tellboss.local` |
| `PILOT_HOTEL_OWNER_PASSWORD` | `hotel-pilot-12chars` |

## Smoke

```bash
pnpm --filter @tellboss/api smoke:pilot-hotel
```

Beklenen: `idempotentCreate`, `queueVisible`, `transitionOk`.

## Manuel checklist

1. [ ] Guest `/m/pilot-otel` menü
2. [ ] Oda QR `?sp=` ile request API
3. [ ] Operator login → Oda istekleri kuyruğu
4. [ ] Advance OPEN → IN_PROGRESS → RESOLVED
5. [ ] Cafe Plus smoke hâlâ yeşil (`smoke:pilot-cafe`)

## R3-PLUS

Kod kapısı: P08 cafe smoke + P10 hotel smoke CI yeşil.  
Saha imza: cafe + hotel checklist’ler imzalanınca R3-PLUS “saha GEÇ”.

## Bilinen kusurlar (blokör değil)

| Madde | Not |
| --- | --- |
| Guest request UI yok | Public API var; form saha ihtiyacına |
| Request SSE yok | 12s poll yeterli |
| Department routing basit | `department` string alanı |

## Blokör kararı

Entitlement kırığı veya migrate fail blokör. UI eksikleri saha pilotunu engellemez.
