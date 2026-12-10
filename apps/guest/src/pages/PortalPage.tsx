import { Link, useParams, useSearchParams } from 'react-router-dom'
import { guestPath, useVenueCapabilities } from '../lib/guestNavigation'
import { HotelServiceLinks } from '../components/HotelServiceLinks'

export function PortalPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  const { caps, loading } = useVenueCapabilities(slug)

  if (!loading && !caps) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Portal bulunamadı</h1>
        <p className="guest__hint">Bağlantıyı kontrol edin.</p>
      </main>
    )
  }

  if (loading || !caps) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <p className="guest__hint">Yükleniyor…</p>
      </main>
    )
  }

  const hasPortal = caps.features.includes('guest_portal')
  const hasMenu = caps.features.includes('menu')
  if (!hasPortal) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>{caps.name}</h1>
        <p className="guest__hint">Misafir portal bu planda açık değil.</p>
        {hasMenu ? (
          <p className="guest__hint">
            <Link className="guest__link" to={guestPath(slug, '', sp)}>
              Menüye git
            </Link>
          </p>
        ) : null}
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">{caps.name}</h1>
        <p className="guest__sub">Misafir portalı · {caps.plan}</p>
      </header>

      <HotelServiceLinks slug={slug} sp={sp} features={caps.features} surface="portal" />
    </main>
  )
}
