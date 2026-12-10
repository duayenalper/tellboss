import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  type QueueRequest,
  fetchRequestQueue,
  fetchVenuePlan,
  logout,
  nextRequestStatus,
  statusLabel,
  transitionRequest,
} from '../lib/api'

const COLUMNS: QueueRequest['status'][] = ['OPEN', 'IN_PROGRESS', 'RESOLVED']
const POLL_MS = 12_000
const DEPARTMENT_LABELS: Record<string, string> = {
  HK: 'Kat hizmetleri', TECH: 'Teknik servis', FRONTDESK: 'Resepsiyon', SERVICE: 'Servis',
}
const departmentLabel = (code: string) => DEPARTMENT_LABELS[code] ?? code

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
      return 'Oda malzemeleri'
    case 'other':
      return 'Diğer'
    default:
      return kind
  }
}

export function RequestQueuePage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [items, setItems] = useState<QueueRequest[]>([])
  const [departments, setDepartments] = useState<string[]>([])
  const [department, setDepartment] = useState('')
  const [counts, setCounts] = useState<Partial<Record<QueueRequest['status'], number>>>({})
  const requestSequence = useRef(0)
  const [canBoard, setCanBoard] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setCanBoard(false)
    void fetchVenuePlan(venueId).then(plan => {
      if (!cancelled) setCanBoard(plan.features.includes('kitchen_board') || plan.features.includes('room_service'))
    }).catch(() => undefined)
    return () => { cancelled = true }
  }, [venueId])

  const refresh = useCallback(async () => {
    const sequence = ++requestSequence.current
    try {
      const data = await fetchRequestQueue(venueId, department || undefined)
      if (sequence !== requestSequence.current) return
      setItems(data.items)
      setDepartments(data.departments)
      setCounts(data.counts)
      setError(null)
    } catch (err) {
      if (sequence !== requestSequence.current) return
      setItems([])
      setCounts({})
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
  }, [navigate, venueId, department])

  useEffect(() => {
    void refresh()
    const id = window.setInterval(() => void refresh(), POLL_MS)
    return () => { window.clearInterval(id); requestSequence.current++ }
  }, [refresh])

  const grouped = useMemo(() => {
    const map: Record<string, QueueRequest[]> = { OPEN: [], IN_PROGRESS: [], RESOLVED: [] }
    for (const r of items) {
      if (map[r.status]) map[r.status]!.push(r)
    }
    return map
  }, [items])

  async function advance(row: QueueRequest) {
    const to = nextRequestStatus(row.status)
    if (!to) return
    setBusyId(row.id)
    setActionError(null)
    try {
      await transitionRequest(venueId, row.id, to, row.version)
      await refresh()
    } catch {
      await refresh()
      setActionError('Durum güncellenemedi — kuyruk yenilendi. Tekrar deneyin.')
    } finally {
      setBusyId(null)
    }
  }

  async function cancel(row: QueueRequest) {
    setBusyId(row.id)
    setActionError(null)
    try {
      await transitionRequest(venueId, row.id, 'CANCELLED', row.version)
      await refresh()
    } catch {
      await refresh()
      setActionError('İptal başarısız — kuyruk yenilendi. Tekrar deneyin.')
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
          <button type="button" className="op-ghost" onClick={() => { setActionError(null); void refresh() }}>
            Yenile
          </button>
          {canBoard && <Link className="op-ghost" to={`/board/${venueId}`}>
            Mutfak
          </Link>}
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

      {error ? <p className="op-error" role="alert">{error}</p> : null}
      {actionError ? <p className="op-error" role="alert">{actionError}</p> : null}

      <div className="op-queue-filter">
        <label htmlFor="department-filter">Departman</label>
        <select id="department-filter" disabled={busyId !== null} value={department} onChange={e => {
          requestSequence.current++
          setActionError(null)
          setDepartment(e.target.value)
          setItems([])
          setCounts({})
        }}>
          <option value="">{departments.length === 1 ? 'Yetkili departmanım' : 'Tüm yetkili departmanlar'}</option>
          {departments.map(d => <option key={d} value={d}>{departmentLabel(d)}</option>)}
        </select>
        <span>Her durum için en fazla 100 kayıt gösterilir.</span>
      </div>
      <div className="op-board">
        {COLUMNS.map((col) => (
          <section key={col} className="op-col">
            <h2>
              {statusLabel(col)}
              <span>{counts[col] ?? 0}</span>
            </h2>
            <ul>
              {(grouped[col] ?? []).map((row) => (
                <li key={row.id} className="op-card">
                  <div className="op-card__head">
                    <strong>
                      {row.servicePoint.label}
                      {row.department ? ` · ${departmentLabel(row.department)}` : ''}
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
                    {row.status !== 'RESOLVED' && <button
                      type="button"
                      className="op-danger"
                      disabled={busyId === row.id}
                      onClick={() => void cancel(row)}
                    >
                      İptal
                    </button>}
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
