# TellBoss

Kafe + otel Venue OS. Ürün: [`docs/TELLBOSS.md`](docs/TELLBOSS.md) · Plan: [`docs/architecture/MASTER-PLAN.md`](docs/architecture/MASTER-PLAN.md)

## Geliştirme hafızası

```bash
bash scripts/dev-status.sh
# veya: pnpm dev:status
```

Kısa komut (AI/insan): **sıradaki adıma geç** → [`docs/dev/advance.md`](docs/dev/advance.md)  
Durum: [`docs/dev/STATE.md`](docs/dev/STATE.md) · [iOS öncelikli yol haritası](docs/mobile/IOS-ROADMAP.md)

## Hızlı başlangıç (P01)

```bash
# Node >= 22
corepack enable
pnpm install

# Postgres
docker compose up -d

# API health iskeleti
pnpm --filter @tellboss/api dev
# → http://127.0.0.1:3000/health/live

# Marketing (mevcut)
cd web && npm ci && npm run dev
```

## Önemli yollar

| Yol | Rol |
| --- | --- |
| `web/` | Pazarlama + menü aracı (korunur) |
| `apps/api` | Platform API |
| `apps/guest` | Misafir PWA (P04) |
| `apps/operator` | Operator PWA (P07) |
| `backend/`, `mobile-app/` | Dondurulmuş legacy |
