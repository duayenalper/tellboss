import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  type QueueRequest,
  fetchRequestQueue,
  logout,
  nextRequestStatus,
  statusLabel,
  transitionRequest,
} from '../lib/api'

const COLUMNS: QueueRequest['status'][] = ['OPEN', 'IN_PROGRESS']
const POLL_MS = 12_000

function kindLabel(kind: string) {
  switch (kind) {
    case 'call_waiter':
      return 'Garson'
    case 'bill_request':
      return 'Hesap'
    case 'housekeeping':
      return 'Kat'
    case 'frontdesk':
      return 'Resepsiyon'
    case 'maintenance':
      return 'Teknik'
    case 'amenity':
      return 'Amenity'
    default:
      return kind
  }
}

export function RequestQueuePage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [items, setItems] = useState<QueueRequest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchRequestQueue(venueId)
      setItems(data.items)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      if (msg.includes('403') || msg.includes('feature_not_entitled')) {
        setError('Bu venue için oda isteği özelliği yok (Plus Hotel gerekir).')
        return
      }
      setError('Kuyruk yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
    const id = window.setInterval(() => void refresh(), POLL_MS)
    return () => window.clearInterval(id)
  }, [refresh])

  const grouped = useMemo(() => {
    const map: Record<string, QueueRequest[]> = { OPEN: [], IN_PROGRESS: [] }
    for (const r of items) {
      if (map[r.status]) map[r.status]!.push(r)
    }
    return map
  }, [items])

  async function advance(row: QueueRequest) {
    const to = nextRequestStatus(row.status)
    if (!to) return
    setBusyId(row.id)
    try {
      await transitionRequest(venueId, row.id, to, row.version)
      await refresh()
    } catch {
      setError('Geçiş çakıştı — yenilendi')
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function cancel(row: QueueRequest) {
    setBusyId(row.id)
    try {
      await transitionRequest(venueId, row.id, 'CANCELLED', row.version)
      await refresh()
    } catch {
      setError('İptal başarısız')
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>İstekler</h1>
        </div>
        <div className="op-top__meta">
          <span className="op-live op-live--poll">poll 12s</span>
          <button type="button" className="op-ghost" onClick={() => void refresh()}>
            Yenile
          </button>
          <Link className="op-ghost" to={`/board/${venueId}`}>
            Mutfak
          </Link>
          <Link className="op-ghost" to="/home">
            Ana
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

      {error ? <p className="op-error">{error}</p> : null}

      <div className="op-board op-board--2">
        {COLUMNS.map((col) => (
          <section key={col} className="op-col">
            <h2>
              {statusLabel(col)}
              <span>{grouped[col]?.length ?? 0}</span>
            </h2>
            <ul>
              {(grouped[col] ?? []).map((row) => (
                <li key={row.id} className="op-card">
                  <div className="op-card__head">
                    <strong>
                      {row.servicePoint.label}
                      {row.department ? ` · ${row.department}` : ''}
                    </strong>
                    <time>{new Date(row.createdAt).toLocaleTimeString('tr-TR')}</time>
                  </div>
                  <p className="op-card__kind">{kindLabel(row.kind)}</p>
                  <p className="op-card__note">{row.body}</p>
                  <div className="op-card__actions">
                    {nextRequestStatus(row.status) ? (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void advance(row)}
                      >
                        {statusLabel(nextRequestStatus(row.status)!)}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="op-danger"
                      disabled={busyId === row.id}
                      onClick={() => void cancel(row)}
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
    </main>
  )
}
