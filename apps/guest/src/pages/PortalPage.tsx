import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { localized } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { guestPath, useVenueCapabilities } from '../lib/guestNavigation'
import { HotelServiceLinks } from '../components/HotelServiceLinks'

export function PortalPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  const { caps, loading } = useVenueCapabilities(slug)
  const profile = useGuestProfile()
  const language = useGuestLanguage(slug, caps?.features.includes('i18n') === true, caps?.locale)
  const { lang } = language
  const l = (tr: string, en: string) => localized(lang, tr, en)

  if (!loading && !caps) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{l('Portal bulunamadı', 'Portal not found')}</h1>
        <p className="guest__hint">{l('Bağlantıyı kontrol edin.', 'Check your connection.')}</p>
      </main>
    )
  }

  if (loading || !caps) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <p className="guest__hint">{l('Yükleniyor…', 'Loading…')}</p>
      </main>
    )
  }

  const hasPortal = caps.features.includes('guest_portal')
  const hasMenu = caps.features.includes('menu')
  if (!hasPortal) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{caps.name}</h1>
        <p className="guest__hint">{l('Misafir portal bu planda açık değil.', 'Guest portal unavailable on this plan.')}</p>
        {hasMenu ? (
          <p className="guest__hint">
            <Link className="guest__link" to={guestPath(slug, '', sp)}>
              {l('Menüye git', 'Go to menu')}
            </Link>
          </p>
        ) : null}
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        {language.enabled && <LanguageSwitch {...language} />}
        <GuestBrand showVenue={false} />
        <h1 className="guest__venue">{caps.name}</h1>
        <p className="guest__sub">{l('Misafir portalı', 'Guest portal')}{profile?.tableLabel ? ` · ${profile.tableLabel}` : ''}</p>
      </header>

      <HotelServiceLinks slug={slug} sp={sp} features={caps.features} surface="portal" lang={lang} />
    </main>
  )
}
