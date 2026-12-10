import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchDeal, logout, upsertDeal, type VenueDeal } from '../lib/api'

function toLocalInput(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromLocalInput(value: string) {
  if (!value.trim()) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

export function DealPage() {
  const { venueId = '' } = useParams()
  return <DealContent key={venueId} venueId={venueId} />
}

function DealContent({ venueId }: { venueId: string }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [bodyEn, setBodyEn] = useState('')
  const [active, setActive] = useState(true)
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loadedVenue, setLoadedVenue] = useState<string | null>(null)

  const applyDeal = useCallback((deal: VenueDeal | null) => {
    setTitle(deal?.title ?? '')
    setBody(deal?.body ?? '')
    setTitleEn(deal?.titleEn ?? '')
    setBodyEn(deal?.bodyEn ?? '')
    setActive(deal?.active ?? true)
    setStartsAt(toLocalInput(deal?.startsAt))
    setEndsAt(toLocalInput(deal?.endsAt))
  }, [])

  useEffect(() => {
    let cancelled = false
    setError(null)
    setOk(false)
    setLoadedVenue(null)
    void fetchDeal(venueId).then(data => {
      if (cancelled) return
      applyDeal(data.deal)
      setLoadedVenue(venueId)
    }).catch(err => {
      if (cancelled) return
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
      } else if (msg.includes('403') || msg.includes('feature_not_entitled')) {
        setError('Günün fırsatı Premium Cafe planında açılır.')
      } else {
        setError('Yüklenemedi')
      }
    })
    return () => { cancelled = true }
  }, [applyDeal, navigate, venueId])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (loadedVenue !== venueId || busy) return
    setBusy(true)
    setOk(false)
    setError(null)
    try {
      const { deal } = await upsertDeal(venueId, {
        title,
        body,
        titleEn: titleEn.trim() || null,
        bodyEn: bodyEn.trim() || null,
        active,
        startsAt: fromLocalInput(startsAt),
        endsAt: fromLocalInput(endsAt),
      })
      applyDeal(deal)
      setOk(true)
    } catch {
      setError('Kaydedilemedi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Günün fırsatı</h1>
          <p className="op-top__meta">Misafir menü vitrini</p>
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
      {ok ? <p className="op-sub">Kaydedildi.</p> : null}

      {loadedVenue !== venueId && !error && <p className="op-sub">Yükleniyor…</p>}
      {loadedVenue === venueId && <form className="op-deal" onSubmit={onSubmit}>
        <fieldset className="op-deal-fields" disabled={busy}>
        <label>
          <span>Başlık</span>
          <input
            aria-label="Başlık"
            required
            minLength={2}
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Örn. 2. kahve bedava"
          />
        </label>
        <label>
          <span>Açıklama</span>
          <textarea
            aria-label="Açıklama"
            maxLength={500}
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Kısa kural / geçerlilik"
          />
        </label>
        <label><span>İngilizce başlık (opsiyonel)</span><input aria-label="İngilizce başlık (opsiyonel)" maxLength={120} value={titleEn} onChange={e => setTitleEn(e.target.value)} /></label>
        <label><span>İngilizce açıklama (opsiyonel)</span><textarea aria-label="İngilizce açıklama (opsiyonel)" maxLength={500} rows={3} value={bodyEn} onChange={e => setBodyEn(e.target.value)} /></label>
        <label className="op-deal__check">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          <span>Aktif</span>
        </label>
        <label>
          <span>Başlangıç (opsiyonel)</span>
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </label>
        <label>
          <span>Bitiş (opsiyonel)</span>
          <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </label>
        </fieldset>
        <button type="submit" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </form>}
    </main>
  )
}
