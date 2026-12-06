# Paket sırası (P00–P15)

Kaynak: `docs/architecture/MASTER-PLAN.md` §14. Satış kapıları §15.

| ID | Ad | Bağımlılık | Satış kapısı |
| --- | --- | --- | --- |
| P00 | Envanter + karar kilidi | — | — |
| P01 | Workspace, CI, compose | P00 | — |
| P02 | Tenant, staff, plan/permissions | P01 | — |
| P03 | Catalog + .menu import | P02 | — |
| P04 | Standart yayın, QR, Guest PWA | P03 | — |
| P05 | Standart feedback Worker | P04 | **R1-STANDARD** |
| P06 | Order domain + concurrency | P02/P04 | — |
| P07 | Cafe Operator board + realtime | P06 | — |
| P08 | Cafe saha pilotu | P07 | **R2-PLUS-CAFE** |
| P09 | Hotel Request modülü | P02/P04/P07 | — |
| P10 | Hotel pilot + Plus hardening | P09 | **R3-PLUS** |
| P11 | Premium Hotel | P09 | — |
| P12 | Premium Cafe | P07 | **R4-PREMIUM** |
| P13 | B2B abonelik | P02 + satış | **R5-REVENUE** |
| P14 | Ops kalite / ölçek | sürekli | — |
| P15 | Guest / Loyalty | kanıt sonrası | **ADR-007 Accepted** · GEÇ |

Aktif paket: `docs/dev/STATE.md` (P00–P15 tamam).
