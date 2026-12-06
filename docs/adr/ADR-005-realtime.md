# ADR-005 — Realtime

- **Durum:** Accepted · 2026-12-06 · **Amend** P14 (2026-12-06)
- **Karar (hedef):** Mutation REST; Socket.IO sinyal; reconnect/HTTP resync; 10–15s poll fallback. Source of truth DB + outbox.
- **MVP (shipped P07):** Nest **SSE** stream (`/orders/stream`) + **~12s HTTP poll** fallback. Socket.IO henüz yok; ADR hedefi aynı kalır (opsiyonel sonraki dilim).
- **Gerekçe:** Tahta güncelliği; bağlantı kaybı sipariş kaybettirmez. SSE+poll, Socket.IO olmadan da resync/poll şartını karşılar (P07 acceptance).
- **Sonuç:** Room/venue scoped board; event fingerprint + poll; WS/Socket.IO eklenince aynı outbox/version sözleşmesi.
- **Doküman:** Canon + ARCHITECTURE “Realtime” satırları MVP’yi yansıtır; Socket.IO = hedef / opsiyonel.