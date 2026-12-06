# @tellboss/guest

Misafir PWA — salt okunur menü.

## Rotalar

- `/m/:slug` — CDN/snapshot menü (`/snapshots/:slug/manifest.json`)
- `/m/:slug?sp=:opaqueId` — ServicePoint QR bağlamı (kimlik değil)

## Yerel

```bash
pnpm --filter @tellboss/guest install
pnpm --filter @tellboss/guest dev
```

Demo: http://127.0.0.1:5174/m/demo

Snapshot yazımı: API `LocalSnapshotStore` → `apps/guest/public/snapshots/` (veya `TELLBOSS_SNAPSHOT_ROOT`).
