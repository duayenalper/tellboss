/**
 * Founder bootstrap — creates org + venue + plan + owner.
 * Usage:
 *   DATABASE_URL=... pnpm --filter @tellboss/api seed:founder
 */
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { PlanId, Vertical } from '@prisma/client'
import { AppModule } from '../app.module'
import { AuthService } from '../identity/auth.service'

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const auth = app.get(AuthService)

  const result = await auth.founderBootstrap({
    orgName: process.env.SEED_ORG_NAME ?? 'Demo Org',
    venueName: process.env.SEED_VENUE_NAME ?? 'Demo Cafe',
    slug: process.env.SEED_SLUG ?? 'demo-cafe',
    vertical: (process.env.SEED_VERTICAL as Vertical) ?? 'cafe',
    plan: (process.env.SEED_PLAN as PlanId) ?? 'standart',
    ownerEmail: process.env.SEED_OWNER_EMAIL ?? 'owner@example.com',
    ownerPassword: process.env.SEED_OWNER_PASSWORD ?? 'change-me-now-12',
    ownerName: process.env.SEED_OWNER_NAME ?? 'Owner',
  })

  console.log(JSON.stringify({ ok: true, ...result }, null, 2))
  await app.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
