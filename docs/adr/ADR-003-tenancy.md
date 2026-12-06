# ADR-003 — Multi-tenant tenancy

- **Durum:** Accepted · 2026-12-06
- **Karar:** Organization → Venue(slug). Tüm iş verisinde venueId/org scope. Repository tenant context zorunlu. RLS ikinci savunma (spike).
- **Gerekçe:** Veri karışması birincil teknik risk.
- **Sonuç:** Negatif cross-tenant testler üretim kapısı (P02).
