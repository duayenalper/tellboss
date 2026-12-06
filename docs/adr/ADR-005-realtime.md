# ADR-005 — Realtime

- **Durum:** Accepted · 2026-12-06
- **Karar:** Mutation REST; Socket.IO sinyal; reconnect/HTTP resync; 10–15s poll fallback. Source of truth DB + outbox.
- **Gerekçe:** Tahta güncelliği; WS kaybı sipariş kaybettirmez.
- **Sonuç:** Room üyeliği venue rolü ile; event dedupe/version.
