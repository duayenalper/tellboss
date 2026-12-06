import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { assignPlan, fetchVenuePlan, logout, type VenuePlanView } from '../lib/api'

const PLANS = ['standart', 'plus', 'premium'] as const

export function PlanPage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [view, setView] = useState<VenuePlanView | null>(null)
  const [plan, setPlan] = useState<string>('plus')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchVenuePlan(venueId)
      setView(data)
      setPlan(data.plan)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      setError('Plan yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setOk(false)
    setError(null)
    try {
      await assignPlan(venueId, { plan, reason })
      setOk(true)
      setReason('')
      await refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('billing_forbidden')) {
        setError('Yalnız owner / platform_admin plan değiştirebilir.')
      } else if (msg.includes('plan_unchanged')) {
        setError('Plan zaten bu değerde.')
      } else if (msg.includes('invalid_reason')) {
        setError('Denetim notu en az 3 karakter olmalı.')
      } else {
        setError('Kaydedilemedi')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Abonelik / plan</h1>
          <p className="op-top__meta">Manuel atama · R5-REVENUE</p>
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

      {error ? <p className="op-error">{error}</p> : null}
      {ok ? <p className="op-sub">Plan güncellendi · özellikler senkron.</p> : null}

      {view ? (
        <>
          <p className="op-sub">
            {view.name} · {view.vertical} · rev {view.revision}
            {view.reason ? ` · son not: ${view.reason}` : ''}
          </p>
          <p className="op-features">{view.features.join(' · ')}</p>
        </>
      ) : null}

      <form className="op-deal" onSubmit={onSubmit}>
        <label>
          <span>Plan</span>
          <select value={plan} onChange={(e) => setPlan(e.target.value)}>
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Denetim notu</span>
          <input
            required
            minLength={3}
            maxLength={240}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Örn. Pilot upgrade — imza R4"
          />
        </label>
        <button type="submit" disabled={busy || !view}>
          {busy ? 'Kaydediliyor…' : 'Planı ata'}
        </button>
      </form>

      {view && view.history.length > 0 ? (
        <>
          <h2 className="op-sub">Geçmiş</h2>
          <ul className="op-soldout">
            {view.history.map((h) => (
              <li key={h.id}>
                <div>
                  <strong>
                    {h.fromPlan ?? '—'} → {h.toPlan}
                  </strong>
                  <span>
                    rev {h.revision} · {new Date(h.createdAt).toLocaleString('tr-TR')}
                  </span>
                </div>
                <span>{h.reason}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </main>
  )
}
