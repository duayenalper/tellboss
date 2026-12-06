/** TellBoss menü import şeması — sisteme doğrudan yüklenebilir dosya. */
export const MENU_SCHEMA = 'tellboss-menu/v1' as const

export type MenuItemDraft = {
  id: string
  name: string
  price: number | null
  description: string
  category: string
  available: boolean
  /** Ürün görseli (JPEG data URL) — tıklanabilir menü kartı */
  imageDataUrl?: string
}

export type TellBossMenuFile = {
  schema: typeof MENU_SCHEMA
  exportedAt: string
  venueName: string
  currency: 'TRY'
  source: {
    fileName: string
    method: 'pdf-text' | 'ocr' | 'manual'
  }
  categories: Array<{
    name: string
    items: Array<{
      name: string
      price: number | null
      description: string
      available: boolean
      imageDataUrl?: string
    }>
  }>
}

export function newItemId() {
  return `item_${Math.random().toString(36).slice(2, 10)}`
}

export function buildMenuFile(
  items: MenuItemDraft[],
  venueName: string,
  source: TellBossMenuFile['source'],
): TellBossMenuFile {
  const order: string[] = []
  const map = new Map<string, MenuItemDraft[]>()

  for (const item of items) {
    const cat = item.category.trim() || 'Genel'
    if (!map.has(cat)) {
      map.set(cat, [])
      order.push(cat)
    }
    map.get(cat)!.push(item)
  }

  return {
    schema: MENU_SCHEMA,
    exportedAt: new Date().toISOString(),
    venueName: venueName.trim() || 'İsimsiz işletme',
    currency: 'TRY',
    source,
    categories: order.map((name) => ({
      name,
      items: (map.get(name) ?? []).map(({ name: n, price, description, available, imageDataUrl }) => ({
        name: n,
        price,
        description,
        available,
        ...(imageDataUrl ? { imageDataUrl } : {}),
      })),
    })),
  }
}

export function countImages(items: MenuItemDraft[]) {
  return items.filter((i) => Boolean(i.imageDataUrl)).length
}
