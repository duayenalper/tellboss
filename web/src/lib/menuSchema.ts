/** TellBoss menü import şeması — sisteme doğrudan yüklenebilir dosya. */
export const MENU_SCHEMA = 'tellboss-menu/v1' as const

export type MenuItemDraft = {
  id: string
  name: string
  price: number | null
  description: string
  /** Ana kategori (sticky şerit) */
  category: string
  /** Alt kategori (bölüm başlığı); boş = doğrudan kategori altında */
  subcategory: string
  available: boolean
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
    sections: Array<{
      name: string | null
      items: Array<{
        name: string
        price: number | null
        description: string
        available: boolean
        imageDataUrl?: string
      }>
    }>
  }>
}

export type MenuSubSection = {
  subcategory: string
  items: MenuItemDraft[]
}

export type MenuCategorySection = {
  category: string
  subs: MenuSubSection[]
}

export function newItemId() {
  return `item_${Math.random().toString(36).slice(2, 10)}`
}

export function formatPrice(price: number | null, currency: 'TRY' | string = 'TRY') {
  if (price == null) return 'Fiyat sorulur'
  const formatted = Number.isInteger(price) ? String(price) : price.toFixed(2)
  if (currency === 'TRY') return `${formatted} ₺`
  return `${formatted} ${currency}`
}

export function countMenuItems(file: TellBossMenuFile) {
  return file.categories.reduce(
    (n, cat) => n + cat.sections.reduce((m, sec) => m + sec.items.length, 0),
    0,
  )
}

export function countMenuImages(file: TellBossMenuFile) {
  return file.categories.reduce(
    (n, cat) =>
      n +
      cat.sections.reduce(
        (m, sec) => m + sec.items.filter((i) => Boolean(i.imageDataUrl)).length,
        0,
      ),
    0,
  )
}

export function buildMenuFile(
  items: MenuItemDraft[],
  venueName: string,
  source: TellBossMenuFile['source'],
): TellBossMenuFile {
  const catOrder: string[] = []
  const byCat = new Map<string, MenuItemDraft[]>()

  for (const item of items) {
    const cat = item.category.trim() || 'Genel'
    if (!byCat.has(cat)) {
      byCat.set(cat, [])
      catOrder.push(cat)
    }
    byCat.get(cat)!.push(item)
  }

  return {
    schema: MENU_SCHEMA,
    exportedAt: new Date().toISOString(),
    venueName: venueName.trim() || 'İsimsiz işletme',
    currency: 'TRY',
    source,
    categories: catOrder.map((name) => {
      const list = byCat.get(name) ?? []
      const secOrder: string[] = []
      const bySec = new Map<string, MenuItemDraft[]>()
      for (const item of list) {
        const sec = item.subcategory.trim()
        const key = sec || ''
        if (!bySec.has(key)) {
          bySec.set(key, [])
          secOrder.push(key)
        }
        bySec.get(key)!.push(item)
      }
      return {
        name,
        sections: secOrder.map((key) => ({
          name: key || null,
          items: (bySec.get(key) ?? []).map(
            ({ name: n, price, description, available, imageDataUrl }) => ({
              name: n,
              price,
              description,
              available,
              ...(imageDataUrl ? { imageDataUrl } : {}),
            }),
          ),
        })),
      }
    }),
  }
}

export function countImages(items: MenuItemDraft[]) {
  return items.filter((i) => Boolean(i.imageDataUrl)).length
}

/**
 * Misafir menü önizlemesi: kategori → alt kategori → ürün kartları.
 * Duayenpdf’nin “bölge → kart” ayrımının menü hiyerarşisi karşılığı.
 */
export function groupMenuSections(items: MenuItemDraft[]): MenuCategorySection[] {
  const catOrder: string[] = []
  const byCat = new Map<string, MenuItemDraft[]>()

  for (const item of items.filter((i) => i.name.trim())) {
    const category = item.category.trim() || 'Genel'
    if (!byCat.has(category)) {
      byCat.set(category, [])
      catOrder.push(category)
    }
    byCat.get(category)!.push(item)
  }

  return catOrder.map((category) => {
    const list = byCat.get(category) ?? []
    const subOrder: string[] = []
    const bySub = new Map<string, MenuItemDraft[]>()
    for (const item of list) {
      const sub = item.subcategory.trim() || 'Genel'
      if (!bySub.has(sub)) {
        bySub.set(sub, [])
        subOrder.push(sub)
      }
      bySub.get(sub)!.push(item)
    }
    return {
      category,
      subs: subOrder.map((subcategory) => ({
        subcategory,
        items: bySub.get(subcategory) ?? [],
      })),
    }
  })
}
