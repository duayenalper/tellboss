# Runbook — Cafe Plus saha pilotu (P08 / R2-PLUS-CAFE)

## Amaç

Tek Plus cafe venue ile menü yayın → QR → sipariş → operator board zincirini doğrulamak.

## Önkoşul

- Postgres ayakta (`docker compose up -d` veya CI service)
- `pnpm install` + `pnpm --filter @tellboss/api prisma:generate`
- `DATABASE_URL=postgresql://tellboss:tellboss@127.0.0.1:5432/tellboss`

## Seed

```bash
pnpm --filter @tellboss/api exec prisma migrate deploy
pnpm --filter @tellboss/api seed:pilot-cafe
```

Çıktı: `venueId`, `ownerEmail` / `ownerPassword`, `servicePoints[].qrPath`, snapshot path.

Varsayılanlar:

| Env | Default |
| --- | --- |
| `PILOT_SLUG` | `pilot-sahil` |
| `PILOT_OWNER_EMAIL` | `pilot@tellboss.local` |
| `PILOT_OWNER_PASSWORD` | `pilot-pass-12chars` |

## Smoke (API)

```bash
pnpm --filter @tellboss/api smoke:pilot-cafe
```

Beklenen: `ok: true`, `idempotentCreate`, `boardVisible`, `transitionOk`.

## Manuel UI checklist

1. [ ] Guest: `apps/guest` → `/m/pilot-sahil` menü görünür (snapshot)
2. [ ] Guest: QR path `?sp=` ile feedback/order bağlamı
3. [ ] Guest: public order API (Plus) — Standart’ta 403
4. [ ] Operator: login pilot user → `/board/:venueId`
5. [ ] Board: yeni sipariş kolonu + advance (version)
6. [ ] SSE veya poll 12s ile tahta güncellenir
7. [ ] Feedback: `/m/pilot-sahil/feedback` + drain/console mail

## R2-PLUS-CAFE satış kapısı

Mühendislik zinciri (seed+smoke+board) yeşilse **kod kapısı** tamam.  
Gerçek saha (bir cafe’de canlı QR + personel kullanımı) ayrı satış/saha onayıdır — bu runbook’taki manuel checklist imzalanınca R2-PLUS-CAFE “saha GEÇ” sayılır.

## Bilinen kusurlar (blokör değil)

| Madde | Not |
| --- | --- |
| Guest order UI yok | Sipariş API hazır; guest form P07+ ince dilim / saha ihtiyacına |
| Socket.IO yok | SSE + poll ADR-005 yeterli |
| R2 CDN yok | Local snapshot adapter |
| Resend secret yoksa | Console mail transport |

## Blokör kararı

Yukarıdaki kusurlar saha pilotunu **engellemez** (API+board+seed ile doğrulanır). Blokör: migrate fail, entitlement yanlış plan, idempotency kırığı.
