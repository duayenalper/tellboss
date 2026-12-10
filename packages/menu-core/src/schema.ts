import { z } from 'zod'

export const MENU_SCHEMA = 'tellboss-menu/v1' as const
export const MENU_PACKAGE_SCHEMA = 'tellboss-menu-package/v1' as const

const ItemSchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameEn: z.string().trim().max(200).optional(),
  price: z.number().finite().nonnegative().nullable(),
  description: z.string().max(2000).default(''),
  descriptionEn: z.string().trim().max(2000).optional(),
  available: z.boolean().default(true),
  imageDataUrl: z.string().max(5_000_000).optional(),
})

const SectionSchema = z.object({
  name: z.string().nullable(),
  nameEn: z.string().trim().max(120).optional(),
  items: z.array(ItemSchema).min(1),
})

const CategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().max(120).optional(),
  sections: z.array(SectionSchema).min(1),
})

export const TellBossMenuFileSchema = z.object({
  schema: z.literal(MENU_SCHEMA),
  exportedAt: z.string().min(1),
  venueName: z.string().trim().min(1).max(200),
  currency: z.literal('TRY'),
  source: z.object({
    fileName: z.string(),
    method: z.enum(['pdf-text', 'ocr', 'manual']),
  }),
  categories: z.array(CategorySchema).min(1),
})

export type TellBossMenuFile = z.infer<typeof TellBossMenuFileSchema>

export type NormalizedItem = {
  name: string
  nameEn?: string
  description: string
  descriptionEn?: string
  available: boolean
  priceMinor: number | null
  category: string
  categoryEn?: string
  subcategory: string | null
  subcategoryEn?: string
  imageDataUrl?: string
}

export type NormalizedMenu = {
  schema: typeof MENU_SCHEMA
  venueName: string
  currency: 'TRY'
  source: TellBossMenuFile['source']
  exportedAt: string
  items: NormalizedItem[]
}
