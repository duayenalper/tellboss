import { sanitizeImageDataUrl } from './media'
import { NormalizedMenu, TellBossMenuFile } from './schema'

/** Major TRY units (float from tool) → integer kuruş. */
export function toMinorUnits(price: number | null): number | null {
  if (price == null) return null
  return Math.round(price * 100)
}

export function normalizeMenu(menu: TellBossMenuFile): NormalizedMenu {
  const items = menu.categories.flatMap((cat) =>
    cat.sections.flatMap((sec) =>
      sec.items.map((item) => {
        const media = sanitizeImageDataUrl(item.imageDataUrl)
        return {
          name: item.name.trim(),
          description: item.description?.trim() ?? '',
          available: item.available,
          priceMinor: toMinorUnits(item.price),
          category: cat.name.trim(),
          subcategory: sec.name?.trim() || null,
          ...(media.imageDataUrl ? { imageDataUrl: media.imageDataUrl } : {}),
        }
      }),
    ),
  )

  return {
    schema: menu.schema,
    venueName: menu.venueName,
    currency: menu.currency,
    source: menu.source,
    exportedAt: menu.exportedAt,
    items,
  }
}
