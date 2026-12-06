import { useMemo, useState } from 'react'
import type { MenuItemDraft } from '../lib/menuSchema'

/** Standart misafir şablonu — tıklanabilir dijital menü önizlemesi */
export function MenuGuestPreview({
  venueName,
  items,
}: {
  venueName: string
  items: MenuItemDraft[]
}) {
  const categories = useMemo(() => {
    const order: string[] = []
    const map = new Map<string, MenuItemDraft[]>()
    for (const item of items.filter((i) => i.name.trim())) {
      const cat = item.category.trim() || 'Genel'
      if (!map.has(cat)) {
        map.set(cat, [])
        order.push(cat)
      }
      map.get(cat)!.push(item)
    }
    return order.map((name) => ({ name, items: map.get(name)! }))
  }, [items])

  const [activeCat, setActiveCat] = useState<string | null>(null)
  const [selected, setSelected] = useState<MenuItemDraft | null>(null)

  const currentCat = activeCat ?? categories[0]?.name ?? null
  const visible = categories.find((c) => c.name === currentCat)?.items ?? []

  if (!categories.length) {
    return (
      <div className="guest-menu guest-menu--empty">
        <p>Ürün eklenince burada tıklanabilir menü önizlemesi görünür.</p>
      </div>
    )
  }

  return (
    <div className="guest-menu">
      <header className="guest-menu__top">
        <p className="guest-menu__brand">
          Tell<span>Boss</span>
        </p>
        <h3>{venueName.trim() || 'İşletme menüsü'}</h3>
        <p>Menü-only · sipariş kapalı · hesap yok</p>
      </header>

      <div className="guest-menu__cats" role="tablist" aria-label="Kategoriler">
        {categories.map((c) => (
          <button
            key={c.name}
            type="button"
            role="tab"
            aria-selected={c.name === currentCat}
            className={c.name === currentCat ? 'is-on' : ''}
            onClick={() => {
              setActiveCat(c.name)
              setSelected(null)
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="guest-menu__grid">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            className="guest-menu__card"
            onClick={() => setSelected(item)}
          >
            <div className="guest-menu__media">
              {item.imageDataUrl ? (
                <img src={item.imageDataUrl} alt="" />
              ) : (
                <div className="guest-menu__ph" aria-hidden="true">
                  {item.name.slice(0, 1).toLocaleUpperCase('tr-TR')}
                </div>
              )}
            </div>
            <div className="guest-menu__meta">
              <strong>{item.name}</strong>
              <span>{item.price != null ? `${formatPrice(item.price)} ₺` : 'Fiyat yok'}</span>
            </div>
          </button>
        ))}
      </div>

      {selected ? (
        <div className="guest-menu__sheet" role="dialog" aria-label={selected.name}>
          <button type="button" className="guest-menu__sheet-close" onClick={() => setSelected(null)}>
            Kapat
          </button>
          <div className="guest-menu__sheet-media">
            {selected.imageDataUrl ? (
              <img src={selected.imageDataUrl} alt="" />
            ) : (
              <div className="guest-menu__ph guest-menu__ph--lg" aria-hidden="true">
                {selected.name.slice(0, 1).toLocaleUpperCase('tr-TR')}
              </div>
            )}
          </div>
          <h4>{selected.name}</h4>
          {selected.description ? <p>{selected.description}</p> : null}
          <strong className="guest-menu__price">
            {selected.price != null ? `${formatPrice(selected.price)} ₺` : 'Fiyat sorulur'}
          </strong>
          <p className="guest-menu__hint">Standart’ta sipariş kapalı — misafir yalnızca menüyü gezer.</p>
        </div>
      ) : null}
    </div>
  )
}

function formatPrice(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}
