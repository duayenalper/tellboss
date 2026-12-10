import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  type BoardOrder,
  boardStreamUrl,
  fetchBoard,
  logout,
  nextStatus,
  statusLabel,
  transitionOrder,
} from '../lib/api'

const COLUMNS: BoardOrder['status'][] = ['RECEIVED', 'PREPARING', 'READY']
const POLL_MS = 12_000

export function BoardPage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<BoardOrder[]>([])
  const [fingerprint, setFingerprint] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState<'sse' | 'poll' | 'off'>('off')
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const board = await fetchBoard(venueId)
      setOrders(board.items)
      setFingerprint(board.fingerprint)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      setError('Tahta yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  // SSE primary (ADR-005); 12s poll fallback
  useEffect(() => {
    let closed = false
    let es: EventSource | null = null
    try {
      es = new EventSource(boardStreamUrl(venueId), { withCredentials: true })
      es.onopen = () => {
        if (!closed) setLive('sse')
      }
      es.onmessage = (ev) => {
        try {
          const payload = JSON.parse(ev.data) as {
            items?: BoardOrder[]
            fingerprint?: string
            ok?: boolean
          }
          if (payload.items) {
            setOrders(payload.items)
            setFingerprint(payload.fingerprint ?? '')
            setError(null)
          }
        } catch {
          /* ping / malformed */
        }
      }
      es.onerror = () => {
        es?.close()
        if (!closed) setLive('poll')
      }
    } catch {
      setLive('poll')
    }

    const poll = window.setInterval(() => {
      void refresh()
    }, POLL_MS)

    return () => {
      closed = true
      es?.close()
      window.clearInterval(poll)
    }
  }, [refresh, venueId])

  const grouped = useMemo(() => {
    const map: Record<string, BoardOrder[]> = {
      RECEIVED: [],
      PREPARING: [],
      READY: [],
    }
    for (const o of orders) {
      if (map[o.status]) map[o.status]!.push(o)
    }
    return map
  }, [orders])

  async function advance(order: BoardOrder) {
    const to = nextStatus(order.status)
    if (!to) return
    setBusyId(order.id)
    setActionError(null)
    try {
      await transitionOrder(venueId, order.id, to, order.version)
      await refresh()
    } catch {
      await refresh()
      setActionError('Durum güncellenemedi — tahta yenilendi. Tekrar deneyin.')
    } finally {
      setBusyId(null)
    }
  }

  async function cancel(order: BoardOrder) {
    setBusyId(order.id)
    setActionError(null)
    try {
      await transitionOrder(venueId, order.id, 'CANCELLED', order.version)
      await refresh()
    } catch {
      await refresh()
      setActionError('İptal başarısız — tahta yenilendi. Tekrar deneyin.')
    } finally {
      setBusyId(null)
    }
  }

  async function onLogout() {
    await logout().catch(() => undefined)
    navigate('/login', { replace: true })
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Mutfak tahtası</h1>
        </div>
        <div className="op-top__meta">
          <span className={`op-live op-live--${live}`}>
            {live === 'sse' ? 'canlı' : live === 'poll' ? 'poll 12s' : '…'}
          </span>
          <button type="button" className="op-ghost" onClick={() => { setActionError(null); void refresh() }}>
            Yenile
          </button>
          <button type="button" className="op-ghost" onClick={() => void onLogout()}>
            Çıkış
          </button>
        </div>
      </header>

      {error ? <p className="op-error" role="alert">{error}</p> : null}
      {actionError ? <p className="op-error" role="alert">{actionError}</p> : null}
      <p className="op-fp">fp {fingerprint ? fingerprint.slice(0, 24) : '—'}</p>

      <div className="op-board">
        {COLUMNS.map((col) => (
          <section key={col} className="op-col">
            <h2>
              {statusLabel(col)}
              <span>{grouped[col]?.length ?? 0}</span>
            </h2>
            <ul>
              {(grouped[col] ?? []).map((order) => (
                <li key={order.id} className="op-card">
                  <div className="op-card__head">
                    <div className="op-order-identity"><strong className="op-order-code">{order.publicOrderCode}</strong><span>{order.servicePoint.guestLabel ? `${order.servicePoint.guestLabel} (${order.servicePoint.label})` : order.servicePoint.label}</span></div>
                    <time>{new Date(order.createdAt).toLocaleTimeString('tr-TR')}</time>
                  </div>
                  <ul className="op-card__items">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.quantity}× {item.name}
                      </li>
                    ))}
                  </ul>
                  {order.note ? <p className="op-card__note">{order.note}</p> : null}
                  <div className="op-card__actions">
                    {nextStatus(order.status) ? (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void advance(order)}
                      >
                        {statusLabel(nextStatus(order.status)!)}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="op-danger"
                      disabled={busyId === order.id}
                      onClick={() => void cancel(order)}
                    >
                      İptal
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="op-foot">
        <Link to="/home">Ana sayfa</Link>
        {' · '}
        <Link to={`/requests/${venueId}`}>İstekler</Link>
        {' · '}
        <Link to="/login">Hesap değiştir</Link>
      </p>
    </main>
  )
}
