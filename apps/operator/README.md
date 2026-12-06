# @tellboss/operator

Cafe mutfak / servis tahtası (P07).

## Yerel

```bash
pnpm --filter @tellboss/operator dev
```

http://127.0.0.1:5175/login — API proxy `/v1` → `:3000`.

## Tahta

- `GET /v1/venues/:id/orders/board` (kitchen_board)
- `GET /v1/venues/:id/orders/stream` SSE + 12s poll fallback (ADR-005)
- Transition: optimistic `expectedVersion`
