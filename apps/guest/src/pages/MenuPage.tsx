import { useEffect, useState } from 'react'
import { HotelServiceLinks } from '../components/HotelServiceLinks'
import { guestPath } from '../lib/guestNavigation'
import { OrderCart, useOrderCart } from '../components/OrderCart'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  fetchPublicDeal,
  fetchVenueProfile,
  recordVisit,
  submitTableCall,
  type PublicDeal,
  type VenueProfile,
} from '../lib/api'
import { localized, t } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { formatTry, loadPublishedMenu, type MenuFile, type SnapshotManifest } from '../lib/snapshot'

export function MenuPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  return <MenuContent key={JSON.stringify([slug, sp])} slug={slug} servicePointId={sp} />
}

function MenuContent({ slug, servicePointId }: { slug: string; servicePointId: string | null }) {
  const cart = useOrderCart(slug, servicePointId)
  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [manifest, setManifest] = useState<SnapshotManifest | null>(null)
  const [deal, setDeal] = useState<PublicDeal | null>(null)
  const [profile, setProfile] = useState<VenueProfile | null>(null)
  const { lang, setLang } = useGuestLanguage(slug, Boolean(profile?.i18n), profile?.locale)
  const [callBusy, setCallBusy] = useState<string | null>(null)
  const [callMsg, setCallMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeCat, setActiveCat] = useState('')

  useEffect(() => {
    let cancelled = false
    setError(null)
    setMenu(null)
    setDeal(null)
    setCallMsg(null)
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
    }).catch(() => undefined)
    void fetchVenueProfile(slug, servicePointId).then((p) => {
      if (cancelled || !p) return
      setProfile(p)
      if (p.branding?.accent) {
        document.documentElement.style.setProperty('--accent', p.branding.accent)
      }
    }).catch(() => undefined)
    recordVisit(slug, servicePointId)
    return () => {
      cancelled = true
    }
  }, [slug, servicePointId])

  async function onTableCall(kind: 'call_waiter' | 'bill_request') {
    if (!servicePointId) {
      setCallMsg(lang === 'en' ? 'Table QR required.' : 'Masa QR gerekli.')
      return
    }
    setCallBusy(kind)
    setCallMsg(null)
    try {
      await submitTableCall(slug, { servicePointId, kind })
      setCallMsg(
        kind === 'call_waiter'
          ? lang === 'en'
            ? 'Waiter called.'
            : 'Garson çağrıldı.'
          : lang === 'en'
            ? 'Bill requested.'
            : 'Hesap istendi.',
      )
    } catch (err) {
      const code = err instanceof Error ? err.message : 'failed'
      setCallMsg(
        code === 'feature_not_entitled'
          ? lang === 'en'
            ? 'Not available on this plan.'
            : 'Bu planda kapalı.'
          : lang === 'en'
            ? 'Could not send.'
            : 'Gönderilemedi.',
      )
    } finally {
      setCallBusy(null)
    }
  }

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
  const features = profile?.features ?? []
  const canOrder = features.includes('ordering')
  const canCallWaiter = features.includes('call_waiter')
  const canBill = features.includes('bill_request')
  const canLoyalty = features.includes('loyalty')
  const showTableCalls = Boolean(servicePointId) && (canCallWaiter || canBill)
  const tableBit = profile?.tableLabel
    ? ` · ${profile.tableLabel}`
    : servicePointId
      ? ` · ${t(lang, features.includes('room_requests') ? 'room' : 'table')}`
      : ''

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        {profile?.i18n && <LanguageSwitch lang={lang} setLang={setLang} />}
        <h1 className="guest__venue">{menu.venueName}</h1>
        {profile?.branding?.tagline ? (
          <p className="guest__tagline">{profile.branding.tagline}</p>
        ) : null}
        <p className="guest__sub">
          {t(lang, 'digitalMenu')}
          {manifest ? ` · r${manifest.currentRevision}` : ''}
          {tableBit}
          {profile?.season ? ` · ${t(lang, 'season')}: ${profile.season.name}` : ''}
        </p>
      </header>

      {deal ? (
        <aside className="guest-deal" aria-label={t(lang, 'dayDeal')}>
          <p className="guest-deal__eyebrow">{t(lang, 'dayDeal')}</p>
          <p className="guest-deal__title">{localized(lang, deal.title, deal.titleEn)}</p>
          {localized(lang, deal.body, deal.bodyEn) ? <p className="guest-deal__body">{localized(lang, deal.body, deal.bodyEn)}</p> : null}
        </aside>
      ) : null}

      {showTableCalls ? (
        <div className="guest-calls">
          {canCallWaiter ? (
            <button
              type="button"
              className="guest-calls__btn"
              disabled={callBusy !== null}
              onClick={() => void onTableCall('call_waiter')}
            >
              {callBusy === 'call_waiter' ? t(lang, 'sending') : t(lang, 'callWaiter')}
            </button>
          ) : null}
          {canBill ? (
            <button
              type="button"
              className="guest-calls__btn"
              disabled={callBusy !== null}
              onClick={() => void onTableCall('bill_request')}
            >
              {callBusy === 'bill_request' ? t(lang, 'sending') : t(lang, 'askBill')}
            </button>
          ) : null}
          {callMsg ? <p className="guest-calls__msg">{callMsg}</p> : null}
        </div>
      ) : null}

      <HotelServiceLinks slug={slug} sp={servicePointId} features={features} lang={lang} surface="menu" />
      {canOrder && !servicePointId && <p className="guest-form__error">{localized(lang, 'Sipariş için masa veya kasa QR’sini açın.', 'Open the table or counter QR to order.')}</p>}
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
              {localized(lang, cat, menu.categories.find(c => c.name === cat)?.nameEn)}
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
            <h2>{localized(lang, cat.name, cat.nameEn)}</h2>
            {cat.sections.map((section, si) => (
              <div key={`${cat.name}-${si}`} className="guest__block">
                {section.name ? <h3>{localized(lang, section.name, section.nameEn)}</h3> : null}
                <ul>
                  {section.items.map((item, ii) => (
                    <li
                      key={`${item.name}-${ii}`}
                      className={item.available === false ? 'is-off' : undefined}
                    >
                      <div className="guest__row">
                        <span className="guest__name">{localized(lang, item.name, item.nameEn)}</span>
                        <span className="guest__price">{formatTry(item.price)}</span>
                      </div>
                      {localized(lang, item.description ?? '', item.descriptionEn) ? (
                        <p className="guest__desc">{localized(lang, item.description ?? '', item.descriptionEn)}</p>
                      ) : null}
                      {item.available === false ? (
                        <p className="guest__badge">{localized(lang, 'Tükendi', 'Sold out')}</p>
                      ) : null}
                      {canOrder && servicePointId && item.available !== false && item.price != null && !cart.done && <button type="button" className="guest-cart__add" disabled={cart.busy} onClick={() => cart.add(item.name, item.price, item.nameEn)}>{localized(lang, 'Sepete ekle', 'Add to cart')}</button>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>

      {canOrder && servicePointId && <OrderCart cart={cart} servicePointId={servicePointId} lang={lang} />}
      <footer className="guest__footer">
        <Link
          className="guest__link"
          to={guestPath(slug, 'feedback', servicePointId)}
        >
          {t(lang, 'feedback')}
        </Link>
        {canLoyalty ? (
          <Link
            className="guest__link"
            to={guestPath(slug, 'sadakat', servicePointId)}
          >
            {t(lang, 'loyalty')}
          </Link>
        ) : null}
      </footer>
    </main>
  )
}

function cssId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, '-')
}
