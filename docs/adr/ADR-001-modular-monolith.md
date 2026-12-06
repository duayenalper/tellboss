# ADR-001 — Modüler monolit (NestJS)

- **Durum:** Accepted · 2026-12-06
- **Karar:** Tek NestJS API process; modül sınırları (orders, requests, catalog, …). Mikroservis yok.
- **Gerekçe:** Tek kişi bakım, dağıtık işlem yok, satış hızı.
- **Sonuç:** Aynı image ile worker ayrımı sonra mümkün; Redis/K8s yok.
