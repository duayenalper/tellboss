import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  type PublishedMenuItem,
  fetchPublishedItems,
  logout,
  setItemAvailability,
} from '../lib/api'

export function SoldOutPage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [items, setItems] = useState<PublishedMenuItem[]>([])
  const [revision, setRevision] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchPublishedItems(venueId)
      setItems(data.items)
      setRevision(data.revision)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      if (msg.includes('403') || msg.includes('feature_not_entitled')) {
        setError('Tükendi özelliği Premium Cafe planında açılır.')
        return
      }
      if (msg.includes('404') || msg.includes('published_menu_not_found')) {
        setError('Yayınlanmış menü yok — önce menü yayınlayın.')
        return
      }
      setError('Liste yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function toggle(item: PublishedMenuItem) {
    setBusyId(item.id)
    try {
      await setItemAvailability(venueId, item.id, !item.available)
      await refresh()
    } catch {
      await refresh()
      setError('Güncelleme başarısız — tekrar deneyin.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Tükendi</h1>
          <p className="op-top__meta">
            {revision != null ? `Yayın r${revision}` : 'Menü'} · canlı güncelleme
          </p>
        </div>
        <div className="op-top__meta">
          <Link className="op-ghost" to="/home">
            Ana sayfa
          </Link>
          <button
            type="button"
            className="op-ghost"
            onClick={() => void logout().then(() => navigate('/login', { replace: true }))}
          >
            Çıkış
          </button>
        </div>
      </header>

      {error ? <p className="op-error" role="alert">{error}</p> : null}

      <ul className="op-soldout">
        {items.map((item) => (
          <li key={item.id} className={item.available ? undefined : 'is-off'}>
            <div>
              <strong>{item.name}</strong>
              <span>
                {item.category}
                {item.subcategory ? ` · ${item.subcategory}` : ''}
              </span>
            </div>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void toggle(item)}
            >
              {item.available ? 'Tükendi işaretle' : 'Geri aç'}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
