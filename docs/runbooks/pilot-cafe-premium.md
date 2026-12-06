# Runbook — Cafe Premium pilot (P12)

## Amaç

Premium cafe venue ile `sold_out`, günün fırsatı (`deal`), garson/hesap ve Plus sipariş DNA’sını doğrulamak.

## Önkoşul

- Postgres + migrate
- `pnpm install`

## Seed

```bash
pnpm --filter @tellboss/api exec prisma migrate deploy
pnpm --filter @tellboss/api seed:pilot-cafe-premium
```

| Env | Default |
| --- | --- |
| `PILOT_PREMIUM_CAFE_SLUG` | `pilot-cafe-premium` |
| `PILOT_PREMIUM_CAFE_OWNER_EMAIL` | `cafe-premium@tellboss.local` |
| `PILOT_PREMIUM_CAFE_OWNER_PASSWORD` | `cafe-premium-12chars` |

## Smoke

```bash
pnpm --filter @tellboss/api smoke:pilot-cafe-premium
```

Beklenen: `dealLive`, `soldOutToggle`, `callWaiter`, `billRequest`, `orderingStillWorks`.

## Manuel checklist

1. [ ] Guest menüde günün fırsatı bandı
2. [ ] Masa QR (`?sp=`) → Garson çağır / Hesap iste
3. [ ] Operator Tükendi + Günün fırsatı + İstekler
4. [ ] Mutfak tahtası sipariş alır
5. [ ] Plus cafe smoke hâlâ yeşil

## Bilinen kusurlar

| Konu | Not |
| --- | --- |
| Season / labels / branding / i18n | P12 dilim 5 GEÇ — `/branding/:venueId` + guest profile |
| R4-PREMIUM saha imza | Cafe + hotel premium checklist; kod smoke ayrı |
