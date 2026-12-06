# Runbook — Ops / restore / health (P14)

## Amaç

Tek instance API (Railway) için canlılık, hazırlık ve basit restore tatbikatı.

## Health probes

| Endpoint | Beklenen | Kullanım |
| --- | --- | --- |
| `GET /health/live` | **200** `{ status: "ok" }` | Process ayakta (liveness) |
| `GET /health/ready` | **200** `{ ok: true, db: true }` | Trafik alabilir (readiness) |
| `GET /health/ready` (DB yok) | **503** `{ ok: false, db: false, checks… }` | Load balancer / deploy gate |

Örnek:

```bash
curl -sf "$API_BASE/health/live"
curl -sf "$API_BASE/health/ready" | jq .
```

`ready` gövdesinde `checks.database.latencyMs`, `uptimeSec`, `node` bulunur. CI `grep '"db":true'` ile uyumlu.

## Deploy öncesi

1. [secrets-checklist.md](./secrets-checklist.md)
2. `pnpm --filter @tellboss/api exec prisma migrate deploy`
3. Pilot smokes (cafe / hotel / premium / `smoke:billing-sync`)
4. `/health/ready` → 200

## Restore tatbikatı (iske instance)

Tek PG + tek API; HA yok. Tatbikat hedefi: yedekten ayağa kalkış bilinçli olsun.

1. Staging PG snapshot / `pg_dump` al (tarih + slug notu).
2. Boş staging DB’ye restore et.
3. `migrate deploy` (idempotent; zaten uygulanmış migration’lar no-op).
4. API’yi yeni `DATABASE_URL` ile başlat → `/health/ready` 200.
5. `seed:pilot-cafe` + `smoke:pilot-cafe` (veya prod-benzeri smoke) yeşil.
6. Guest snapshot (R2/local) erişimi ayrı doğrula — menü CDN DB’den bağımsız.

**Başarı kriteri:** restore + migrate + ready + bir pilot smoke, operatörün kabul ettiği RTO penceresi içinde.

## Incident (özet)

| Belirti | İlk adım |
| --- | --- |
| `/health/live` down | Process / host restart; Railway log |
| `/health/ready` 503 | `DATABASE_URL`, PG connectivity, connection limit |
| Pilot smoke fail | Migrate drift? Seed stale? Feature entitlement |
| Guest menü eski | Publish / snapshot path; sold_out rewrite |

## Bilinen sapmalar

- Realtime: P07 **SSE + ~12s poll** shipped; Socket.IO = ADR-005 hedef (opsiyonel). Canon/ARCHITECTURE buna hizalı (P14 dilim 2).
- Billing: `OrgSubscription.billedPlan` feature gate değildir — `/billing/sync`.
