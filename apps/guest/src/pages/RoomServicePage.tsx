import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ServiceReturnLink } from '../components/HotelServiceLinks'
import { useVenueCapabilities } from '../lib/guestNavigation'
import { OrderCart, useOrderCart } from '../components/OrderCart'
import { formatTry, loadPublishedMenu, type MenuFile } from '../lib/snapshot'

export function RoomServicePage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  return <RoomServiceContent key={JSON.stringify([slug, servicePointId])} slug={slug} servicePointId={servicePointId} />
}

function RoomServiceContent({ slug, servicePointId }: { slug: string; servicePointId: string | null }) {
  const { caps, loading } = useVenueCapabilities(slug)
  const features = caps?.features ?? []

  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const cart = useOrderCart(slug, servicePointId, true)

  useEffect(() => {
    let cancelled = false
    loadPublishedMenu(slug)
      .then(({ menu: m }) => {
        if (!cancelled) setMenu(m)
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'load_failed')
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) return <main className="guest guest--empty"><p className="guest__hint">Yükleniyor…</p></main>
  if (!features.includes('room_service')) return <main className="guest guest--empty"><h1>Oda servisi kapalı</h1><p className="guest__hint">{caps ? 'Bu planda oda servisi açık değil.' : 'Hizmet bilgisi alınamadı. Bağlantıyı kontrol edin.'}</p><ServiceReturnLink slug={slug} sp={servicePointId} features={features} /></main>

  if (loadError) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Menü bulunamadı</h1>
        <p className="guest__hint">Oda servisi için yayınlanmış menü gerekir.</p>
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

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">Oda servisi</h1>
        <p className="guest__sub">{menu.venueName} · hesapsız sipariş</p>
      </header>

      {!servicePointId ? (
        <p className="guest-form__error">Oda QR’si gerekli. Odadaki kodu tarayın.</p>
      ) : null}

      <div className="guest__body">
        {menu.categories.map((cat) => (
          <section key={cat.name} className="guest__section">
            <h2>{cat.name}</h2>
            {cat.sections.map((section, si) => (
              <div key={`${cat.name}-${si}`} className="guest__block">
                {section.name ? <h3>{section.name}</h3> : null}
                <ul>
                  {section.items.map((item, ii) => {
                    const off = item.available === false || item.price == null
                    return (
                      <li key={`${item.name}-${ii}`} className={off ? 'is-off' : undefined}>
                        <div className="guest__row">
                          <span className="guest__name">{item.name}</span>
                          <span className="guest__price">{formatTry(item.price)}</span>
                        </div>
                        {item.description ? (
                          <p className="guest__desc">{item.description}</p>
                        ) : null}
                        {off ? (
                          <p className="guest__badge">
                            {item.available === false ? 'Tükendi' : 'Fiyat yok'}
                          </p>
                        ) : (
                          <button
                            type="button"
                            className="guest-cart__add"
                            disabled={cart.busy || Boolean(cart.done)}
                            onClick={() => cart.add(item.name, item.price)}
                          >
                            Ekle
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>

      <OrderCart cart={cart} servicePointId={servicePointId} room />
      <p className="guest__hint"><ServiceReturnLink slug={slug} sp={servicePointId} features={features} /></p>
    </main>
  )
}
