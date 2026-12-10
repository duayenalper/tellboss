import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { useEffect, useRef, useState } from 'react'
import { useOnlineRevision } from '../lib/useOnlineRevision'
import { HotelServiceLinks } from '../components/HotelServiceLinks'
import { guestPath } from '../lib/guestNavigation'
import { OrderCart, useOrderCart } from '../components/OrderCart'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  fetchPublicDeal,
  recordVisit,
  submitTableCall,
  newIdempotencyKey,
  type PublicDeal,
} from '../lib/api'
import { localized, t } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { formatTry, loadPublishedMenu, type MenuFile } from '../lib/snapshot'

export function MenuPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  return <MenuContent key={JSON.stringify([slug, sp])} slug={slug} servicePointId={sp} />
}

function MenuContent({ slug, servicePointId }: { slug: string; servicePointId: string | null }) {
  const cart = useOrderCart(slug, servicePointId)
  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [deal, setDeal] = useState<PublicDeal | null>(null)
  const profile = useGuestProfile()
  const { lang, setLang } = useGuestLanguage(slug, Boolean(profile?.i18n), profile?.locale)
  const [callBusy, setCallBusy] = useState<string | null>(null)
  const [callMsg, setCallMsg] = useState<'waiter' | 'bill' | 'qr' | 'entitlement' | 'invalid' | 'failure' | null>(null)
  const callPending = useRef(false)
  const callAttempts = useRef<Partial<Record<'call_waiter' | 'bill_request', string>>>({})
  const callMessage = callMsg ? {
    waiter: localized(lang, 'Garson çağrıldı.', 'Waiter called.'),
    bill: localized(lang, 'Hesap istendi.', 'Bill requested.'),
    qr: localized(lang, 'Masa QR gerekli.', 'Table QR required.'),
    entitlement: localized(lang, 'Bu planda kapalı.', 'Not available on this plan.'),
    invalid: localized(lang, 'Masa veya kasa bağlantısı geçersiz. QR ile tekrar açın.', 'Invalid table or counter link. Open the QR again.'),
    failure: localized(lang, 'Gönderilemedi.', 'Could not send.'),
  }[callMsg] : null
  const [error, setError] = useState<string | null>(null)
  const [activeCat, setActiveCat] = useState('')

  const onlineRevision = useOnlineRevision()
  const menuLoaded = useRef(false)
  useEffect(() => {
    recordVisit(slug, servicePointId)
  }, [slug, servicePointId])

  useEffect(() => {
    let cancelled = false
    setError(null)
    if (!menuLoaded.current) void loadPublishedMenu(slug)
      .then(({ menu: m }) => {
        if (cancelled) return
        menuLoaded.current = true
        setMenu(m)
        setActiveCat(m.categories[0]?.name ?? '')
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'load_failed')
      })
    void fetchPublicDeal(slug).then((d) => {
      if (!cancelled) setDeal(d)
    }).catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [slug, onlineRevision])

  async function onTableCall(kind: 'call_waiter' | 'bill_request') {
    if (callPending.current) return
    if (!servicePointId) { setCallMsg('qr'); return }
    const key = callAttempts.current[kind] ?? newIdempotencyKey()
    callAttempts.current[kind] = key
    callPending.current = true
    setCallBusy(kind)
    setCallMsg(null)
    try {
      await submitTableCall(slug, { servicePointId, kind }, key)
      delete callAttempts.current[kind]
      setCallMsg(kind === 'call_waiter' ? 'waiter' : 'bill')
    } catch (err) {
      const code = err instanceof Error ? err.message : 'failed'
      setCallMsg(code === 'feature_not_entitled' ? 'entitlement' : /invalid_service_point|table_call_requires_table/.test(code) ? 'invalid' : 'failure')
    } finally {
      callPending.current = false
      setCallBusy(null)
    }
  }

  if (error) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{localized(lang, 'Menü bulunamadı', 'Menu not found')}</h1>
        <p className="guest__hint">
          {error === 'menu_not_published'
            ? localized(lang, 'Bu mekan henüz yayınlanmamış veya bağlantı hatalı.', 'This venue has not published a menu or the link is invalid.')
            : localized(lang, 'Menü yüklenemedi. Bağlantıyı kontrol edin.', 'Could not load the menu. Check your connection.')}
        </p>
      </main>
    )
  }

  if (!menu) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <p className="guest__hint">{localized(lang, 'Menü yükleniyor…', 'Loading menu…')}</p>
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
        <GuestBrand showVenue={false} />
        {profile?.i18n && <LanguageSwitch lang={lang} setLang={setLang} />}
        <h1 className="guest__venue">{menu.venueName}</h1>
        <p className="guest__sub">
          {t(lang, 'digitalMenu')}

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
          {callMessage ? <p className="guest-calls__msg" role="status">{callMessage}</p> : null}
        </div>
      ) : null}

      <HotelServiceLinks slug={slug} sp={servicePointId} features={features} lang={lang} surface="menu" />
      {canOrder && !servicePointId && <p className="guest-form__error">{localized(lang, 'Sipariş için masa veya kasa QR’sini açın.', 'Open the table or counter QR to order.')}</p>}
      {cats.length > 1 ? (
        <nav className="guest__rail" aria-label={localized(lang, 'Kategoriler', 'Categories')}>
          {cats.map((cat) => (
            <button
              key={cat}
              type="button"
              className={cat === activeCat ? 'is-active' : undefined}
              aria-pressed={cat === activeCat}
              onClick={() => {
                setActiveCat(cat)
                document.getElementById(`cat-${cssId(cat)}`)?.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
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
