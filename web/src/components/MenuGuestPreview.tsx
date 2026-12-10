import { useEffect, useMemo, useRef, useState } from 'react'
import {
  formatPrice,
  groupMenuSections,
  type MenuItemDraft,
} from '../lib/menuSchema'

/** Standart misafir şablonu — Apple-design dijital menü önizlemesi */
export function MenuGuestPreview({
  venueName,
  items,
  tagline,
}: {
  venueName: string
  items: MenuItemDraft[]
  tagline?: string
}) {
  const [lang, setLang] = useState<'tr' | 'en'>('tr')
  const text = (tr: string, en?: string) => lang === 'en' && en?.trim() ? en : tr
  const categoryText = (category: string) => text(category, items.find(i => (i.category.trim() || 'Genel') === category && i.categoryEn?.trim())?.categoryEn)
  const sections = useMemo(() => groupMenuSections(items), [items])
  const categories = useMemo(() => sections.map((s) => s.category), [sections])
  const [activeCatState, setActiveCat] = useState(categories[0] ?? '')
  const activeCat = categories.includes(activeCatState) ? activeCatState : (categories[0] ?? '')
  const [sheet, setSheet] = useState<MenuItemDraft | null>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const catRefs = useRef<Record<string, HTMLElement | null>>({})
  const jumpLockRef = useRef(0)

  useEffect(() => {
    const root = scrollerRef.current
    if (!root || categories.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < jumpLockRef.current) return
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target instanceof HTMLElement) {
          const cat = visible.target.dataset.category
          if (cat) setActiveCat(cat)
        }
      },
      { root, rootMargin: '-22% 0px -52% 0px', threshold: [0.15, 0.45, 0.7] },
    )

    for (const cat of categories) {
      const el = catRefs.current[cat]
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [categories, sections])

  function jumpTo(cat: string) {
    setActiveCat(cat)
    const root = scrollerRef.current
    const el = catRefs.current[cat]
    if (!root || !el) return
    jumpLockRef.current = Date.now() + 650
    const rail = root.querySelector('.guest-menu__rail')
    const railH = rail instanceof HTMLElement ? rail.offsetHeight : 52
    const top = el.offsetTop - railH - 4
    root.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }

  const cover = items.find((i) => i.imageDataUrl)?.imageDataUrl
  const brand = venueName.trim() || 'İşletme menüsü'

  if (!sections.length) {
    return (
      <div className="guest-menu guest-menu--empty">
        <p>Ürün eklenince burada kategori → alt kategori → kart menü önizlemesi görünür.</p>
      </div>
    )
  }

  return (
    <div className="guest-menu guest-menu--phone">
      <div className="guest-menu__bezel" aria-hidden />
      <div className="guest-menu__screen" ref={scrollerRef}>
        <header className="guest-menu__hero">
          {cover ? (
            <div className="guest-menu__hero-media" style={{ backgroundImage: `url(${cover})` }} />
          ) : (
            <div className="guest-menu__hero-media guest-menu__hero-media--empty" />
          )}
          <div className="guest-menu__hero-shade" />
          <div className="guest-menu__hero-copy">
            <p className="guest-menu__kicker">{text('Dijital menü', 'Digital menu')}</p>
            <div className="guest-menu__languages" aria-label="Önizleme dili"><button type="button" aria-pressed={lang === 'tr'} onClick={() => setLang('tr')}>TR</button><button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button></div>
            <h3>{brand}</h3>
            <p>{tagline?.trim() || text('Menü-only · sipariş kapalı · hesap yok', 'Menu only · no account required')}</p>
          </div>
        </header>

        <nav className="guest-menu__rail" aria-label="Kategoriler">
          <div className="guest-menu__rail-inner">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={activeCat === cat ? 'is-on' : ''}
                onClick={() => jumpTo(cat)}
              >
                {categoryText(cat)}
              </button>
            ))}
          </div>
        </nav>

        <div className="guest-menu__body">
          {sections.map((section) => (
            <section
              key={section.category}
              className="guest-menu__cat"
              data-category={section.category}
              ref={(el) => {
                catRefs.current[section.category] = el
              }}
            >
              <header className="guest-menu__cat-head">
                <h4>{categoryText(section.category)}</h4>
              </header>

              {section.subs.map((sub) => (
                <div key={`${section.category}::${sub.subcategory}`} className="guest-menu__sub">
                  {sub.subcategory !== 'Genel' ? (
                    <h5 className="guest-menu__sub-title">{text(sub.subcategory, sub.items.find(i => i.subcategoryEn?.trim())?.subcategoryEn)}</h5>
                  ) : null}
                  <ul className="guest-menu__cards">
                    {sub.items.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="guest-menu__card"
                          onClick={() => setSheet(item)}
                        >
                          <div
                            className={`guest-menu__thumb${item.imageDataUrl ? '' : ' is-empty'}`}
                            style={
                              item.imageDataUrl
                                ? { backgroundImage: `url(${item.imageDataUrl})` }
                                : undefined
                            }
                            aria-hidden
                          >
                            {!item.imageDataUrl ? (
                              <span>{item.name.slice(0, 1).toLocaleUpperCase('tr-TR')}</span>
                            ) : null}
                          </div>
                          <div className="guest-menu__meta">
                            <strong>{text(item.name, item.nameEn)}</strong>
                            {text(item.description, item.descriptionEn) ? (
                              <span className="guest-menu__desc">{text(item.description, item.descriptionEn)}</span>
                            ) : null}
                            <span className="guest-menu__price-line">{formatPrice(item.price)}</span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>

      {sheet ? (
        <div className="guest-menu__sheet" role="dialog" aria-modal="true" aria-label={text(sheet.name, sheet.nameEn)}>
          <button
            type="button"
            className="guest-menu__scrim"
            aria-label="Kapat"
            onClick={() => setSheet(null)}
          />
          <div className="guest-menu__panel">
            <div className="guest-menu__handle" aria-hidden />
            {sheet.imageDataUrl ? (
              <div
                className="guest-menu__sheet-photo"
                style={{ backgroundImage: `url(${sheet.imageDataUrl})` }}
              />
            ) : (
              <div className="guest-menu__sheet-photo guest-menu__sheet-photo--empty" aria-hidden>
                {sheet.name.slice(0, 1).toLocaleUpperCase('tr-TR')}
              </div>
            )}
            <div className="guest-menu__sheet-copy">
              <p className="guest-menu__path">
                {categoryText(sheet.category)}
                {sheet.subcategory?.trim() && sheet.subcategory !== 'Genel'
                  ? ` · ${text(sheet.subcategory, sheet.subcategoryEn)}`
                  : ''}
              </p>
              <h4>{text(sheet.name, sheet.nameEn)}</h4>
              {text(sheet.description, sheet.descriptionEn) ? <p>{text(sheet.description, sheet.descriptionEn)}</p> : null}
              <strong className="guest-menu__price">{formatPrice(sheet.price)}</strong>
              <p className="guest-menu__hint">
                Ücretsiz menü-only — Plus’ta sipariş / oda istekleri, Premium’da portal + oda servisi.
              </p>
              <button type="button" className="btn btn--primary guest-menu__close" onClick={() => setSheet(null)}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
