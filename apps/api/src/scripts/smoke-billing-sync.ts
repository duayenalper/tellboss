/**
 * P13 smoke: venue PlanAssignment features match domain matrix;
 * OrgSubscription.billedPlan may drift without changing flags.
 *
 *   DATABASE_URL=... pnpm --filter @tellboss/api smoke:billing-sync
 */
import 'reflect-metadata'
import { featuresMatchPlan, sortedFeatures } from '@tellboss/domain'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { BillingService } from '../billing/billing.service'
import { AuthService } from '../identity/auth.service'
import { PrismaService } from '../prisma/prisma.service'

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const prisma = app.get(PrismaService)
  const billing = app.get(BillingService)
  const auth = app.get(AuthService)
  const ts = Date.now()

  const seeded = await auth.founderBootstrap({
    orgName: 'Sync Smoke Org',
    venueName: 'Sync Smoke Cafe',
    slug: `sync-smoke-${ts}`,
    vertical: 'cafe',
    plan: 'plus',
    ownerEmail: `sync-smoke-${ts}@tellboss.local`,
    ownerPassword: 'sync-smoke-12chars',
  })

  await billing.assignPlan(
    seeded.venueId,
    seeded.organizationId,
    seeded.staffUserId,
    ['owner', 'platform_admin'],
    { plan: 'premium', reason: 'P13 sync smoke upgrade' },
  )

  const synced = await billing.getFeatureSync(seeded.venueId, seeded.organizationId)
  if (!synced.featureSynced || !synced.ok) throw new Error('feature_sync_failed')
  if (!featuresMatchPlan('premium', 'cafe', synced.features)) {
    throw new Error('matrix_mismatch')
  }
  const expected = sortedFeatures('premium', 'cafe')
  if (JSON.stringify(synced.expectedFeatures) !== JSON.stringify(expected)) {
    throw new Error('expected_features_drift')
  }

  await billing.upsertSubscription(seeded.venueId, seeded.organizationId, ['owner'], {
    billedPlan: 'standart',
    status: 'past_due',
    note: 'Commercial lag — features stay premium',
  })
  const drifted = await billing.getFeatureSync(seeded.venueId, seeded.organizationId)
  if (!drifted.featureSynced) throw new Error('features_broke_on_billing_drift')
  if (drifted.commercialAligned) throw new Error('expected_commercial_misalign')
  if (drifted.venuePlan !== 'premium' || drifted.billedPlan !== 'standart') {
    throw new Error('plan_fields_wrong')
  }

  // Public capabilities must still follow venue plan
  const venue = await prisma.venue.findUniqueOrThrow({
    where: { id: seeded.venueId },
    include: { plan: true },
  })
  const caps = sortedFeatures(venue.plan!.plan, venue.vertical)
  if (!featuresMatchPlan('premium', 'cafe', caps)) throw new Error('public_caps_mismatch')

  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      ok: true,
      featureSynced: true,
      commercialAligned: false,
      venuePlan: 'premium',
      billedPlan: 'standart',
      featureCount: caps.length,
    }),
  )
  await app.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
