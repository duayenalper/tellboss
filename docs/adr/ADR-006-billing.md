# ADR-006 — Billing

- **Durum:** Accepted · 2026-12-06
- **Karar:** Pilot/manuel plan activation + audit. Otomatik iyzico hosted checkout + webhook = P13, satış doğrulaması sonrası. Entitlement ≠ ödeme satırı tek model değil.
- **Gerekçe:** Satıştan önce ödeme entegrasyonu zorunlu değil.
- **Sonuç:** Kart verisi TellBoss DB/log’a girmez.
