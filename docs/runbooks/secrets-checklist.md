# Secrets checklist (staging / production)

P01 dokümanı. Deploy öncesi doldur; secret değerleri asla commit etme.

| Secret / env | Local | Staging | Production | Not |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | compose | ayrı DB | ayrı DB | Private network |
| `API_PORT` | 3000 | — | — | |
| `CORS_ORIGINS` | bilinen loopback originleri / açık liste | HTTPS staging origins | HTTPS exact allowlist (zorunlu) | [M01-B](../mobile/CONNECTION-CONTRACT.md) |
| Session signing / cookie secret | P02 | ayrı | ayrı | |
| R2 access keys | — | staging prefix | prod prefix | |
| `RESEND_API_KEY` | — | staging | prod | Feedback worker |
| `RESEND_FROM` | — | staging | prod | verified sender |
| `MAIL_TRANSPORT` | `console` | `resend` | `resend` | local default console |
| `FEEDBACK_NOTIFY_TO` | opsiyonel | opsiyonel | opsiyonel | yoksa owner e-posta |
| iyzico keys | — | sandbox | live | P13 |
| Sentry DSN | — | opsiyonel | PII scrub | |

Kurallar:
- Staging ve production **ayrı** secret store.
- `.env` gitignore; yalnızca `.env.example` şablon.
- Log’a secret/PII yazma.
