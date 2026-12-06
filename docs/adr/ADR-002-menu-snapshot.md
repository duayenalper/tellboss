# ADR-002 — Menu snapshot / CDN yayın

- **Durum:** Accepted · 2026-12-06
- **Karar:** Standart menü immutable snapshot + public manifest (R2/CDN). Yayın insan kontrollü.
- **Gerekçe:** API’siz okuma, düşük maliyet, rollback = önceki revision.
- **Sonuç:** DB ve object storage non-atomic → publishing state + reconciliation.
