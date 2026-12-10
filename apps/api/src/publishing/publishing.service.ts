import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { resolve } from 'node:path'
import { MENU_SCHEMA, type TellBossMenuFile } from '@tellboss/menu-core'
import { PrismaService } from '../prisma/prisma.service'
import {
  LocalSnapshotStore,
  type SnapshotStore,
  type WriteSnapshotResult,
} from './snapshot-store'

export const SNAPSHOT_STORE = Symbol('SNAPSHOT_STORE')

function defaultSnapshotRoot() {
  if (process.env.TELLBOSS_SNAPSHOT_ROOT) return process.env.TELLBOSS_SNAPSHOT_ROOT
  // Guest static CDN root in monorepo
  const fromApiCwd = resolve(process.cwd(), '../guest/public/snapshots')
  const fromRepoRoot = resolve(process.cwd(), 'apps/guest/public/snapshots')
  return process.cwd().replace(/\\/g, '/').endsWith('/apps/api')
    ? fromApiCwd
    : fromRepoRoot
}

export function createDefaultSnapshotStore(): SnapshotStore {
  return new LocalSnapshotStore(defaultSnapshotRoot())
}

@Injectable()
export class PublishingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SNAPSHOT_STORE) private readonly store: SnapshotStore,
  ) {}

  /** Publish latest draft (or given menuVersionId) as immutable CDN snapshot. */
  async publishVenueMenu(venueId: string, organizationId: string, menuVersionId?: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')

    const version = menuVersionId
      ? await this.prisma.menuVersion.findFirst({
          where: { id: menuVersionId, venueId: venue.id },
          include: { items: { orderBy: { sortOrder: 'asc' } } },
        })
      : await this.prisma.menuVersion.findFirst({
          where: { venueId: venue.id, status: 'draft' },
          orderBy: { revision: 'desc' },
          include: { items: { orderBy: { sortOrder: 'asc' } } },
        })

    if (!version) throw new NotFoundException('menu_version_not_found')

    const menuJson = this.buildGuestMenuJson(version)
    const written = await this.store.writeImmutable({
      slug: venue.slug,
      revision: version.revision,
      menuJson,
    })

    await this.prisma.$transaction([
      this.prisma.menuVersion.updateMany({
        where: { venueId: venue.id, status: 'published' },
        data: { status: 'archived' },
      }),
      this.prisma.menuVersion.update({
        where: { id: version.id },
        data: { status: 'published', publishedAt: new Date() },
      }),
      this.prisma.publication.create({
        data: {
          venueId: venue.id,
          slug: venue.slug,
          menuVersionId: version.id,
          revision: version.revision,
          manifestPath: written.manifestPath,
          snapshotPath: written.snapshotPath,
          contentChecksum: written.contentChecksum,
        },
      }),
    ])

    return {
      slug: venue.slug,
      menuVersionId: version.id,
      ...written,
    }
  }

  async rollback(venueId: string, organizationId: string, revision: number) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')

    let written: WriteSnapshotResult
    try {
      written = await this.store.rollbackToRevision(venue.slug, revision)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'rollback_failed'
      throw new BadRequestException(msg)
    }

    const version = await this.prisma.menuVersion.findFirst({
      where: { venueId: venue.id, revision },
    })
    if (!version) throw new NotFoundException('menu_version_not_found')

    await this.prisma.$transaction([
      this.prisma.menuVersion.updateMany({
        where: { venueId: venue.id, status: 'published' },
        data: { status: 'archived' },
      }),
      this.prisma.menuVersion.update({
        where: { id: version.id },
        data: { status: 'published', publishedAt: new Date() },
      }),
      this.prisma.publication.create({
        data: {
          venueId: venue.id,
          slug: venue.slug,
          menuVersionId: version.id,
          revision,
          manifestPath: written.manifestPath,
          snapshotPath: written.snapshotPath,
          contentChecksum: written.contentChecksum,
        },
      }),
    ])

    return { slug: venue.slug, menuVersionId: version.id, ...written }
  }

  /**
   * Rebuild guest snapshot from published MenuItemRow availability (sold_out).
   * Keeps revision; overwrites current menu.json + manifest checksum.
   */
  async rewritePublishedFromRows(venueId: string, organizationId: string) {
    const venue = await this.prisma.venue.findFirst({
      where: { id: venueId, organizationId },
    })
    if (!venue) throw new NotFoundException('venue_not_found')

    const version = await this.prisma.menuVersion.findFirst({
      where: { venueId: venue.id, status: 'published' },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    })
    if (!version) throw new NotFoundException('published_menu_not_found')

    const source = version.sourceJson as TellBossMenuFile | null
    const sourceItems = source?.schema === MENU_SCHEMA
      ? source.categories.flatMap(c => c.sections.flatMap(s => s.items))
      : []
    // Preserve authored media, translations and grouping when only availability changes.
    const menuJson = source && sourceItems.length === version.items.length
      && sourceItems.every((item, i) => item.name.trim() === version.items[i]?.name)
      ? JSON.stringify({
          ...source,
          categories: source.categories.map(c => ({
            ...c,
            sections: c.sections.map(s => ({
              ...s,
              items: s.items.map(item => ({ ...item, available: version.items[sourceItems.indexOf(item)]!.available })),
            })),
          })),
        }) + '\n'
      : this.buildGuestMenuJsonFromRows(version)
    // Keep sourceJson aligned so later full publishes don't revive sold-out items.
    await this.prisma.menuVersion.update({
      where: { id: version.id },
      data: { sourceJson: JSON.parse(menuJson) as object },
    })

    try {
      return await this.store.rewriteCurrent(venue.slug, menuJson)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'rewrite_failed'
      throw new BadRequestException(msg)
    }
  }

  private buildGuestMenuJson(version: {
    venueName: string
    currency: string
    sourceJson: unknown
    items: Array<{
      category: string
      categoryEn?: string | null
      subcategory: string | null
      subcategoryEn?: string | null
      name: string
      nameEn?: string | null
      description: string
      descriptionEn?: string | null
      priceMinor: number | null
      available: boolean
    }>
  }): string {
    const source = version.sourceJson as TellBossMenuFile | null
    if (source && typeof source === 'object' && source.schema === MENU_SCHEMA) {
      return `${JSON.stringify(source)}\n`
    }
    return this.buildGuestMenuJsonFromRows(version)
  }

  private buildGuestMenuJsonFromRows(version: {
    venueName: string
    items: Array<{
      category: string
      categoryEn?: string | null
      subcategory: string | null
      subcategoryEn?: string | null
      name: string
      nameEn?: string | null
      description: string
      descriptionEn?: string | null
      priceMinor: number | null
      available: boolean
    }>
  }): string {
    const byCat = new Map<string, TellBossMenuFile['categories'][0]>()
    for (const item of version.items) {
      let cat = byCat.get(item.category)
      if (!cat) {
        cat = { name: item.category, ...(item.categoryEn ? { nameEn: item.categoryEn } : {}), sections: [] }
        byCat.set(item.category, cat)
      }
      const section =
        cat.sections.find((s) => s.name === (item.subcategory ?? null)) ??
        (() => {
          const s = {
            name: item.subcategory,
            ...(item.subcategoryEn ? { nameEn: item.subcategoryEn } : {}),
            items: [] as TellBossMenuFile['categories'][0]['sections'][0]['items'],
          }
          cat!.sections.push(s)
          return s
        })()
      section.items.push({
        name: item.name,
        ...(item.nameEn ? { nameEn: item.nameEn } : {}),
        description: item.description,
        ...(item.descriptionEn ? { descriptionEn: item.descriptionEn } : {}),
        price: item.priceMinor == null ? null : item.priceMinor / 100,
        available: item.available,
      })
    }

    const rebuilt: TellBossMenuFile = {
      schema: MENU_SCHEMA,
      exportedAt: new Date().toISOString(),
      venueName: version.venueName,
      currency: 'TRY',
      source: { fileName: 'rebuild', method: 'manual' },
      categories: [...byCat.values()],
    }
    return `${JSON.stringify(rebuilt)}\n`
  }
}
