import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { localized } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { useEffect, useRef, useState } from 'react'
import { useOnlineRevision } from '../lib/useOnlineRevision'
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
  const profile = useGuestProfile()
  const language = useGuestLanguage(slug, caps?.features.includes('i18n') === true, caps?.locale)
  const { lang } = language
  const l = (tr: string, en: string) => localized(lang, tr, en)
  const features = caps?.features ?? []

  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const cart = useOrderCart(slug, servicePointId)

  const onlineRevision = useOnlineRevision()
  const menuLoaded = useRef(false)
  useEffect(() => {
    if (menuLoaded.current) return
    let cancelled = false
    setLoadError(null)
    loadPublishedMenu(slug)
      .then(({ menu: m }) => {
        if (!cancelled) { menuLoaded.current = true; setMenu(m) }
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'load_failed')
      })
    return () => {
      cancelled = true
    }
  }, [slug, onlineRevision])

  if (loading) return <main className="guest guest--empty"><p className="guest__hint">{l('Yükleniyor…', 'Loading…')}</p></main>
  if (!features.includes('room_service')) return <main className="guest guest--empty"><h1>{l('Oda servisi kapalı', 'Room service unavailable')}</h1><p className="guest__hint">{caps ? l('Bu planda oda servisi açık değil.', 'Room service is not available on this plan.') : l('Hizmet bilgisi alınamadı. Bağlantıyı kontrol edin.', 'Could not load services. Check your connection.')}</p><ServiceReturnLink slug={slug} sp={servicePointId} features={features} lang={lang} /></main>

  if (loadError) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{l('Menü bulunamadı', 'Menu not found')}</h1>
        <p className="guest__hint">{l('Oda servisi için yayınlanmış menü gerekir.', 'A published menu is required for room service.')}</p>
      </main>
    )
  }

  if (!menu) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <p className="guest__hint">{l('Menü yükleniyor…', 'Loading menu…')}</p>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        {language.enabled && <LanguageSwitch {...language} />}
        <GuestBrand />
        <h1 className="guest__venue">{l('Oda servisi', 'Room service')}</h1>
        <p className="guest__sub">{menu.venueName} · {l('hesapsız sipariş', 'Order without an account')}{profile?.tableLabel ? ` · ${profile.tableLabel}` : ''}</p>
      </header>

      {!servicePointId ? (
        <p className="guest-form__error">{l('Oda QR’si gerekli. Odadaki kodu tarayın.', 'Room QR required. Scan the code in your room.')}</p>
      ) : null}

      <div className="guest__body">
        {menu.categories.map((cat) => (
          <section key={cat.name} className="guest__section">
            <h2>{localized(lang, cat.name, cat.nameEn)}</h2>
            {cat.sections.map((section, si) => (
              <div key={`${cat.name}-${si}`} className="guest__block">
                {section.name ? <h3>{localized(lang, section.name, section.nameEn)}</h3> : null}
                <ul>
                  {section.items.map((item, ii) => {
                    const off = item.available === false || item.price == null
                    return (
                      <li key={`${item.name}-${ii}`} className={off ? 'is-off' : undefined}>
                        <div className="guest__row">
                          <span className="guest__name">{localized(lang, item.name, item.nameEn)}</span>
                          <span className="guest__price">{formatTry(item.price)}</span>
                        </div>
                        {localized(lang, item.description ?? '', item.descriptionEn) ? (
                          <p className="guest__desc">{localized(lang, item.description ?? '', item.descriptionEn)}</p>
                        ) : null}
                        {off ? (
                          <p className="guest__badge">
                            {item.available === false ? l('Tükendi', 'Sold out') : l('Fiyat yok', 'No price')}
                          </p>
                        ) : (
                          <button
                            type="button"
                            className="guest-cart__add"
                            disabled={cart.busy || Boolean(cart.done)}
                            onClick={() => cart.add(item.name, item.price, item.nameEn)}
                          >
                            {l('Ekle', 'Add')}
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

      <OrderCart cart={cart} servicePointId={servicePointId} room lang={lang} />
      <p className="guest__hint"><ServiceReturnLink slug={slug} sp={servicePointId} features={features} lang={lang} /></p>
    </main>
  )
}
