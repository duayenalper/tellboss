import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  assignPlan,
  createInvoice,
  fetchVenueBilling,
  fetchVenuePlan,
  logout,
  markInvoicePaid,
  upsertSubscription,
  type VenueBillingView,
  type VenuePlanView,
} from '../lib/api'

const PLANS = ['standart', 'plus', 'premium'] as const
const SUB_STATUSES = ['trial', 'active', 'past_due', 'cancelled'] as const

function formatTry(minor: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(minor / 100)
}

export function PlanPage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [view, setView] = useState<VenuePlanView | null>(null)
  const [billing, setBilling] = useState<VenueBillingView | null>(null)
  const [plan, setPlan] = useState<string>('plus')
  const [reason, setReason] = useState('')
  const [billedPlan, setBilledPlan] = useState('plus')
  const [subStatus, setSubStatus] = useState<string>('active')
  const [subNote, setSubNote] = useState('')
  const [invAmount, setInvAmount] = useState('4999')
  const [invDesc, setInvDesc] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [planData, billData] = await Promise.all([
        fetchVenuePlan(venueId),
        fetchVenueBilling(venueId),
      ])
      setView(planData)
      setPlan(planData.plan)
      setBilling(billData)
      if (billData.subscription) {
        setBilledPlan(billData.subscription.billedPlan)
        setSubStatus(billData.subscription.status)
        setSubNote(billData.subscription.note ?? '')
      } else {
        setBilledPlan(planData.plan)
      }
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      setError('Plan / fatura yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function onAssignPlan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setOk(null)
    setError(null)
    try {
      await assignPlan(venueId, { plan, reason })
      setOk('Plan güncellendi · özellikler senkron.')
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
        setError('Plan kaydedilemedi')
      }
    } finally {
      setBusy(false)
    }
  }

  async function onSaveSubscription(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setOk(null)
    setError(null)
    try {
      await upsertSubscription(venueId, {
        billedPlan,
        status: subStatus,
        note: subNote || null,
      })
      setOk('Abonelik kaydı güncellendi (özellik kapısı değişmez).')
      await refresh()
    } catch {
      setError('Abonelik kaydı başarısız')
    } finally {
      setBusy(false)
    }
  }

  async function onCreateInvoice(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setOk(null)
    setError(null)
    try {
      const lira = Number(invAmount.replace(',', '.'))
      if (!Number.isFinite(lira) || lira < 0) throw new Error('invalid_amount')
      const amountMinor = Math.round(lira * 100)
      await createInvoice(venueId, {
        amountMinor,
        description: invDesc,
      })
      setOk('Fatura kesildi.')
      setInvDesc('')
      await refresh()
    } catch {
      setError('Fatura oluşturulamadı')
    } finally {
      setBusy(false)
    }
  }

  async function onMarkPaid(invoiceId: string) {
    setBusy(true)
    setError(null)
    try {
      await markInvoicePaid(venueId, invoiceId)
      setOk('Fatura ödendi olarak işaretlendi.')
      await refresh()
    } catch {
      setError('Ödeme işaretlenemedi')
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
          <p className="op-top__meta">Manuel atama · fatura stub · R5-REVENUE</p>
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
      {ok ? <p className="op-sub">{ok}</p> : null}

      {view ? (
        <>
          <p className="op-sub">
            {view.name} · {view.vertical} · feature plan: {view.plan} · rev {view.revision}
            {view.reason ? ` · son not: ${view.reason}` : ''}
          </p>
          <p className="op-features">{view.features.join(' · ')}</p>
        </>
      ) : null}

      <form className="op-deal" onSubmit={onAssignPlan}>
        <label>
          <span>Feature plan (Venue)</span>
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

      <h2 className="op-sub">Ticari abonelik (org · manuel)</h2>
      <form className="op-deal" onSubmit={onSaveSubscription}>
        <label>
          <span>Faturalanan plan</span>
          <select value={billedPlan} onChange={(e) => setBilledPlan(e.target.value)}>
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Durum</span>
          <select value={subStatus} onChange={(e) => setSubStatus(e.target.value)}>
            {SUB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Not</span>
          <input
            maxLength={240}
            value={subNote}
            onChange={(e) => setSubNote(e.target.value)}
            placeholder="Havale / sözleşme no"
          />
        </label>
        <button type="submit" disabled={busy}>
          Abonelik kaydet
        </button>
      </form>
      {billing?.sync ? (
        <p className="op-features">
          sync={billing.sync.ok ? 'ok' : 'FAIL'}
          {` · features ${billing.sync.featureSynced ? 'eşleşti' : 'sapma'}`}
          {billing.sync.commercialAligned
            ? ' · ticari hizalı'
            : ` · uyarı: billed≠feature (${billing.sync.billedPlan}≠${billing.sync.venuePlan})`}
        </p>
      ) : null}
      {billing?.subscription ? (
        <p className="op-features">provider={billing.subscription.provider}</p>
      ) : null}

      <h2 className="op-sub">Manuel fatura</h2>
      <form className="op-deal" onSubmit={onCreateInvoice}>
        <label>
          <span>Tutar (TRY)</span>
          <input
            value={invAmount}
            onChange={(e) => setInvAmount(e.target.value)}
            inputMode="decimal"
            required
          />
        </label>
        <label>
          <span>Açıklama</span>
          <input
            required
            minLength={2}
            maxLength={160}
            value={invDesc}
            onChange={(e) => setInvDesc(e.target.value)}
            placeholder="Premium cafe — Aralık"
          />
        </label>
        <button type="submit" disabled={busy}>
          Fatura kes
        </button>
      </form>

      {billing && billing.invoices.length > 0 ? (
        <ul className="op-soldout">
          {billing.invoices.map((inv) => (
            <li key={inv.id}>
              <div>
                <strong>
                  {formatTry(inv.amountMinor)} · {inv.status}
                </strong>
                <span>{inv.description}</span>
              </div>
              {inv.status === 'issued' ? (
                <button type="button" disabled={busy} onClick={() => void onMarkPaid(inv.id)}>
                  Ödendi
                </button>
              ) : (
                <span>{inv.paidAt ? new Date(inv.paidAt).toLocaleDateString('tr-TR') : inv.status}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {view && view.history.length > 0 ? (
        <>
          <h2 className="op-sub">Plan geçmişi</h2>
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
