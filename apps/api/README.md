# @tellboss/api

NestJS modüler monolit. Probes:

```bash
pnpm --filter @tellboss/api dev
curl -sf localhost:3000/health/live
curl -sf localhost:3000/health/ready   # 503 when DB down
```

Ops: `docs/runbooks/ops.md`.
