/**
 * Founder menu import → draft MenuVersion
 * Usage:
 *   DATABASE_URL=... VENUE_ID=... ORG_ID=... MENU_JSON=./sample.json \
 *     pnpm --filter @tellboss/api import:menu
 */
import 'reflect-metadata'
import { readFileSync } from 'node:fs'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../app.module'
import { CatalogService } from '../catalog/catalog.service'

async function main() {
  const venueId = process.env.VENUE_ID
  const organizationId = process.env.ORG_ID
  const path = process.env.MENU_JSON
  if (!venueId || !organizationId || !path) {
    throw new Error('VENUE_ID, ORG_ID, MENU_JSON required')
  }
  const raw = readFileSync(path, 'utf8')
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  })
  const catalog = app.get(CatalogService)
  const draft = await catalog.importDraftFromJson(venueId, organizationId, raw)
  console.log(
    JSON.stringify(
      {
        ok: true,
        menuVersionId: draft.id,
        revision: draft.revision,
        itemCount: draft.items.length,
      },
      null,
      2,
    ),
  )
  await app.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
