# @tellboss/feedback-worker

Standart plan e-posta geri bildirimi (P05). Redis/BullMQ yok — PG `received` kuyruğu drain.

```bash
DATABASE_URL=... MAIL_TRANSPORT=console pnpm --filter @tellboss/feedback-worker start
```

Production: `RESEND_API_KEY`, `RESEND_FROM`, isteğe bağlı `FEEDBACK_NOTIFY_TO`.
Alıcı yoksa venue/org `owner` e-postası kullanılır.
