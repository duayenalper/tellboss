import { describe, expect, it } from 'vitest'
import { normalizeMenu, validateMenu, MENU_SCHEMA } from '@tellboss/menu-core'

describe('catalog import contract', () => {
  it('accepts v1 menu and normalizes kuruş', () => {
    const menu = {
      schema: MENU_SCHEMA,
      exportedAt: new Date().toISOString(),
      venueName: 'Sahil',
      currency: 'TRY' as const,
      source: { fileName: 'a.pdf', method: 'manual' as const },
      categories: [
        {
          name: 'Yiyecek',
          sections: [
            {
              name: null,
              items: [{ name: 'Tost', price: 120, description: '', available: true }],
            },
          ],
        },
      ],
    }
    const v = validateMenu(menu)
    expect(v.ok).toBe(true)
    if (!v.ok) return
    const n = normalizeMenu(v.menu)
    expect(n.items[0]?.priceMinor).toBe(12000)
  })
})
