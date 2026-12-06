import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { submitRoomServiceOrder, tryToMinor } from '../lib/api'
import { formatTry, loadPublishedMenu, type MenuFile } from '../lib/snapshot'

type CartLine = {
  key: string
  name: string
  unitPriceMajor: number
  quantity: number
}

export function RoomServicePage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  const portalQs = servicePointId ? `?sp=${encodeURIComponent(servicePointId)}` : ''

  const [menu, setMenu] = useState<MenuFile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [cart, setCart] = useState<CartLine[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ orderId: string; status: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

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

  const totalMajor = useMemo(
    () => cart.reduce((sum, line) => sum + line.unitPriceMajor * line.quantity, 0),
    [cart],
  )

  function addItem(name: string, price: number | null) {
    if (price == null) return
    const key = `${name}:${price}`
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key)
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(l.quantity + 1, 99) } : l,
        )
      }
      return [...prev, { key, name, unitPriceMajor: price, quantity: 1 }]
    })
  }

  function changeQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) =>
          l.key === key ? { ...l, quantity: Math.min(99, Math.max(0, l.quantity + delta)) } : l,
        )
        .filter((l) => l.quantity > 0),
    )
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!servicePointId) {
      setError('Oda bağlantısı eksik. QR üzerinden tekrar deneyin.')
      return
    }
    if (cart.length === 0) {
      setError('Sepete en az bir ürün ekleyin.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const result = await submitRoomServiceOrder(slug, {
        servicePointId,
        note: note.trim() || undefined,
        items: cart.map((l) => ({
          name: l.name,
          quantity: l.quantity,
          unitPriceMinor: tryToMinor(l.unitPriceMajor),
        })),
      })
      setDone({ orderId: result.orderId, status: result.status })
    } catch (err) {
      const code = err instanceof Error ? err.message : 'submit_failed'
      setError(
        code === 'feature_not_entitled'
          ? 'Bu planda oda servisi kapalı.'
          : code === 'room_service_requires_room' || code === 'invalid_service_point'
            ? 'Oda bağlantısı geçersiz. QR ile tekrar açın.'
            : 'Sipariş gönderilemedi. Lütfen tekrar deneyin.',
      )
    } finally {
      setBusy(false)
    }
  }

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

  if (done) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Sipariş alındı</h1>
        <p className="guest__hint">
          Durum: {done.status}
          <br />
          Ref: {done.orderId.slice(0, 8)}
        </p>
        <p className="guest__hint">Ödeme odaya yazılır veya teslimatta — TellBoss tahsil etmez.</p>
        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}/portal${portalQs}`}>
            Portala dön
          </Link>
        </p>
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
                            onClick={() => addItem(item.name, item.price)}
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

      <form className="guest-cart" onSubmit={onSubmit}>
        <h2 className="guest-cart__title">Sepet</h2>
        {cart.length === 0 ? (
          <p className="guest__hint">Henüz ürün yok.</p>
        ) : (
          <ul className="guest-cart__list">
            {cart.map((line) => (
              <li key={line.key} className="guest-cart__line">
                <div>
                  <strong>{line.name}</strong>
                  <span className="guest__hint">
                    {' '}
                    · {formatTry(line.unitPriceMajor)} × {line.quantity}
                  </span>
                </div>
                <div className="guest-cart__qty">
                  <button type="button" onClick={() => changeQty(line.key, -1)} aria-label="Azalt">
                    −
                  </button>
                  <span>{line.quantity}</span>
                  <button type="button" onClick={() => changeQty(line.key, 1)} aria-label="Artır">
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="guest-cart__total">Toplam {formatTry(totalMajor)}</p>

        <label className="guest-form__field">
          <span>Not (isteğe bağlı)</span>
          <textarea
            rows={2}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Alerji, ekstra sos…"
          />
        </label>

        {error ? <p className="guest-form__error">{error}</p> : null}

        <button
          type="submit"
          className="guest-form__submit"
          disabled={busy || !servicePointId || cart.length === 0}
        >
          {busy ? 'Gönderiliyor…' : 'Odaya sipariş gönder'}
        </button>

        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}/portal${portalQs}`}>
            Portala dön
          </Link>
        </p>
      </form>
    </main>
  )
}
