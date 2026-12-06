import { describe, expect, it } from 'vitest'
import { normalizeMenu, toMinorUnits } from './normalize'
import { parseMenuJson, validateMenu } from './validate'
import { MENU_SCHEMA } from './schema'

const sample = {
  schema: MENU_SCHEMA,
  exportedAt: '2026-12-06T00:00:00.000Z',
  venueName: 'Demo Cafe',
  currency: 'TRY',
  source: { fileName: 'menu.pdf', method: 'manual' as const },
  categories: [
    {
      name: 'İçecekler',
      sections: [
        {
          name: 'Sıcak',
          items: [
            { name: 'Çay', price: 40, description: '', available: true },
            { name: 'Kahve', price: 75.5, description: 'Espresso', available: true },
          ],
        },
      ],
    },
  ],
}

describe('menu-core', () => {
  it('validates tellboss-menu/v1', () => {
    const r = validateMenu(sample)
    expect(r.ok).toBe(true)
  })

  it('rejects wrong schema', () => {
    const r = validateMenu({ ...sample, schema: 'other' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error.code).toBe('schema_mismatch')
  })

  it('rejects invalid json', () => {
    const r = parseMenuJson('{no')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error.code).toBe('invalid_json')
  })

  it('normalizes prices to minor units', () => {
    expect(toMinorUnits(75.5)).toBe(7550)
    expect(toMinorUnits(null)).toBeNull()
    const n = normalizeMenu(sample as never)
    expect(n.items).toHaveLength(2)
    expect(n.items[1]?.priceMinor).toBe(7550)
    expect(n.items[1]?.category).toBe('İçecekler')
    expect(n.items[1]?.subcategory).toBe('Sıcak')
  })
})
