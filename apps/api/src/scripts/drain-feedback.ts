/**
 * Drain received feedback → mail → notified.
 *
 *   DATABASE_URL=... MAIL_TRANSPORT=console \
 *     pnpm --filter @tellboss/api feedback:drain
 *
 * Or via worker package:
 *   pnpm --filter @tellboss/feedback-worker start
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { FeedbackNotifyService } from '../feedback/notify.service'

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  })
  const notify = app.get(FeedbackNotifyService)
  const limit = Number(process.env.FEEDBACK_DRAIN_LIMIT ?? 50)
  const result = await notify.drain(limit)
  console.log(JSON.stringify({ ok: true, ...result }, null, 2))
  await app.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
