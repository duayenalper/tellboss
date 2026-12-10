import { Link } from 'react-router-dom'
import { guestPath, type GuestRoute } from '../lib/guestNavigation'
import { localized, t, type GuestLang } from '../lib/i18n'

type Props = { slug: string; sp: string | null; features: string[]; lang?: GuestLang; surface: 'menu' | 'portal' }

/** Feature-gated navigation; the same QR context follows every service link. */
export function HotelServiceLinks({ slug, sp, features, surface, lang = 'tr' }: Props) {
  const links: Array<{ route: GuestRoute; label: string }> = []
  const add = (feature: string, route: GuestRoute, label: string) => {
    if (features.includes(feature)) links.push({ route, label })
  }
  if (surface === 'menu') add('guest_portal', 'portal', t(lang, 'guestPortal'))
  add('room_service', 'room-service', t(lang, 'roomService'))
  if (surface === 'portal') add('menu', '', t(lang, 'menu'))
  add('room_requests', 'request', t(lang, 'roomRequest'))
  if (surface === 'portal') {
    add('email_feedback', 'feedback', t(lang, 'feedbackShort'))
    add('loyalty', 'sadakat', t(lang, 'loyalty'))
  }
  if (!links.length) return null
  return <nav className="guest-portal" aria-label={surface === 'portal' ? 'Portal' : t(lang, 'hotelServices')}>
    {links.map(({ route, label }) => <Link key={route} className="guest-portal__link" to={guestPath(slug, route, sp)}>{label}</Link>)}
  </nav>
}

export function ServiceReturnLink({ slug, sp, features, lang = 'tr' }: Pick<Props, 'slug' | 'sp' | 'features' | 'lang'>) {
  const portal = features.includes('guest_portal')
  return <Link className="guest__link" to={guestPath(slug, portal ? 'portal' : '', sp)}>{portal ? localized(lang, 'Portala dön', 'Back to portal') : localized(lang, 'Menüye dön', 'Back to menu')}</Link>
}
