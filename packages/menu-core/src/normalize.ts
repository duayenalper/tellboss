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
          nameEn: item.nameEn?.trim() || undefined,
          description: item.description?.trim() ?? '',
          descriptionEn: item.descriptionEn?.trim() || undefined,
          available: item.available,
          priceMinor: toMinorUnits(item.price),
          category: cat.name.trim(),
          categoryEn: cat.nameEn?.trim() || undefined,
          subcategory: sec.name?.trim() || null,
          subcategoryEn: sec.nameEn?.trim() || undefined,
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
