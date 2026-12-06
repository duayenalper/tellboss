import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { fetchPublicDeal, type PublicDeal } from '../lib/api'
import { formatTry, loadPublishedMenu, type MenuFile, type SnapshotManifest } from '../lib/snapshot'

export function MenuPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [manifest, setManifest] = useState<SnapshotManifest | null>(null)
  const [deal, setDeal] = useState<PublicDeal | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeCat, setActiveCat] = useState('')

  useEffect(() => {
    let cancelled = false
    setError(null)
    setMenu(null)
    setDeal(null)
    loadPublishedMenu(slug)
      .then(({ menu: m, manifest: man }) => {
        if (cancelled) return
        setMenu(m)
        setManifest(man)
        setActiveCat(m.categories[0]?.name ?? '')
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'load_failed')
      })
    void fetchPublicDeal(slug).then((d) => {
      if (!cancelled) setDeal(d)
    })
    return () => {
      cancelled = true
    }
  }, [slug])

  if (error) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Menü bulunamadı</h1>
        <p className="guest__hint">
          {error === 'menu_not_published'
            ? 'Bu mekan henüz yayınlanmamış veya bağlantı hatalı.'
            : 'Menü yüklenemedi. Bağlantıyı kontrol edin.'}
        </p>
      </main>
    )
  }

  if (!menu) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <p className="guest__hint">Menü yükleniyor…</p>
      </main>
    )
  }

  const cats = menu.categories.map((c) => c.name)

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">{menu.venueName}</h1>
        <p className="guest__sub">
          Dijital menü
          {manifest ? ` · r${manifest.currentRevision}` : ''}
          {servicePointId ? ` · masa` : ''}
        </p>
      </header>

      {deal ? (
        <aside className="guest-deal" aria-label="Günün fırsatı">
          <p className="guest-deal__eyebrow">Günün fırsatı</p>
          <p className="guest-deal__title">{deal.title}</p>
          {deal.body ? <p className="guest-deal__body">{deal.body}</p> : null}
        </aside>
      ) : null}

      {cats.length > 1 ? (
        <nav className="guest__rail" aria-label="Kategoriler">
          {cats.map((cat) => (
            <button
              key={cat}
              type="button"
              className={cat === activeCat ? 'is-active' : undefined}
              onClick={() => {
                setActiveCat(cat)
                document.getElementById(`cat-${cssId(cat)}`)?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }}
            >
              {cat}
            </button>
          ))}
        </nav>
      ) : null}

      <div className="guest__body">
        {menu.categories.map((cat) => (
          <section
            key={cat.name}
            id={`cat-${cssId(cat.name)}`}
            className="guest__section"
            data-category={cat.name}
          >
            <h2>{cat.name}</h2>
            {cat.sections.map((section, si) => (
              <div key={`${cat.name}-${si}`} className="guest__block">
                {section.name ? <h3>{section.name}</h3> : null}
                <ul>
                  {section.items.map((item, ii) => (
                    <li
                      key={`${item.name}-${ii}`}
                      className={item.available === false ? 'is-off' : undefined}
                    >
                      <div className="guest__row">
                        <span className="guest__name">{item.name}</span>
                        <span className="guest__price">{formatTry(item.price)}</span>
                      </div>
                      {item.description ? (
                        <p className="guest__desc">{item.description}</p>
                      ) : null}
                      {item.available === false ? (
                        <p className="guest__badge">Tükendi</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>

      <footer className="guest__footer">
        <Link
          className="guest__link"
          to={`/m/${encodeURIComponent(slug)}/feedback${servicePointId ? `?sp=${encodeURIComponent(servicePointId)}` : ''}`}
        >
          Geri bildirim gönder
        </Link>
      </footer>
    </main>
  )
}

function cssId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, '-')
}
