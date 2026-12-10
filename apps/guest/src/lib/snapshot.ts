export const MENU_SCHEMA = 'tellboss-menu/v1' as const
export const MANIFEST_SCHEMA = 'tellboss-snapshot-manifest/v1' as const

export type SnapshotManifest = {
  schema: typeof MANIFEST_SCHEMA
  slug: string
  currentRevision: number
  menuPath: string
  contentChecksum: string
  publishedAt: string
}

export type MenuItem = {
  name: string
  nameEn?: string
  price: number | null
  description?: string
  descriptionEn?: string
  available?: boolean
}

export type MenuFile = {
  schema: typeof MENU_SCHEMA
  venueName: string
  currency: 'TRY'
  categories: Array<{
    name: string
    nameEn?: string
    sections: Array<{
      name: string | null
      nameEn?: string
      items: MenuItem[]
    }>
  }>
}

export async function loadPublishedMenu(slug: string): Promise<{
  manifest: SnapshotManifest
  menu: MenuFile
}> {
  const manifestRes = await fetch(`/snapshots/${encodeURIComponent(slug)}/manifest.json`, {
    cache: 'no-cache',
  })
  if (!manifestRes.ok) {
    throw new Error(manifestRes.status === 404 ? 'menu_not_published' : 'manifest_fetch_failed')
  }
  const manifest = (await manifestRes.json()) as SnapshotManifest
  if (manifest.schema !== MANIFEST_SCHEMA) {
    throw new Error('invalid_manifest_schema')
  }

  // no-cache: sold_out live patches rewrite the same revision path
  const bust = manifest.contentChecksum
    ? `${manifest.menuPath.includes('?') ? '&' : '?'}c=${encodeURIComponent(manifest.contentChecksum)}`
    : ''
  const menuRes = await fetch(`${manifest.menuPath}${bust}`, { cache: 'no-cache' })
  if (!menuRes.ok) throw new Error('menu_fetch_failed')
  const menu = (await menuRes.json()) as MenuFile
  if (menu.schema !== MENU_SCHEMA) throw new Error('invalid_menu_schema')
  return { manifest, menu }
}

export function formatTry(price: number | null): string {
  if (price == null) return '—'
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(price)
}
