import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchMe, fetchVenuePlan, logout } from '../lib/api'

export function HomePage() {
  const navigate = useNavigate()
  const [venueId, setVenueId] = useState<string | null>(null)
  const [features, setFeatures] = useState<string[]>([])
  const [email, setEmail] = useState('')
  const [canFeedback, setCanFeedback] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMe()
      .then(async (me) => {
        setEmail(me.email)
        const hit = me.memberships.find((m) => m.venueId)
        if (!hit?.venueId) {
          setError('Venue üyeliği yok')
          return
        }
        try {
          const plan = await fetchVenuePlan(hit.venueId)
          setFeatures(plan.features)
          setVenueId(hit.venueId)
        } catch {
          setError('İşletme planı yüklenemedi. Tekrar giriş yapın.')
          return
        }
        setCanFeedback(me.memberships.some(m => m.organizationId === hit.organizationId && (m.venueId === hit.venueId || m.venueId === null) && ['owner', 'manager', 'platform_admin'].includes(m.role)))
      })
      .catch(() => navigate('/login', { replace: true }))
  }, [navigate])

  async function onLogout() {
    await logout().catch(() => undefined)
    navigate('/login', { replace: true })
  }

  if (!venueId && !error) {
    return (
      <main className="op op--center">
        <p className="op-sub">Yükleniyor…</p>
      </main>
    )
  }

  return (
    <main className="op op--center">
      <div className="op-login">
        <p className="op-brand">TellBoss</p>
        <h1>Operator</h1>
        <p className="op-sub">{email || 'Personel paneli'}</p>
        {error ? <p className="op-error">{error}</p> : null}
        {venueId ? (
          <div className="op-home-links">
            {(features.includes('kitchen_board') || features.includes('room_service')) && <Link className="op-home-link" to={`/board/${venueId}`}>
              Mutfak tahtası
            </Link>}
            {features.includes('request_queue') && <Link className="op-home-link" to={`/requests/${venueId}`}>
              İstekler
            </Link>}
            {canFeedback && features.includes('email_feedback') && <Link className="op-home-link" to={`/feedback/${venueId}`}>Geri bildirimler</Link>}
            {features.includes('sold_out') && <Link className="op-home-link" to={`/sold-out/${venueId}`}>
              Tükendi
            </Link>}
            {features.includes('deal') && <Link className="op-home-link" to={`/deal/${venueId}`}>
              Günün fırsatı
            </Link>}
            {features.includes('full_branding') && <Link className="op-home-link" to={`/branding/${venueId}`}>
              Marka & sezon
            </Link>}
            <Link className="op-home-link" to={`/plan/${venueId}`}>
              Abonelik / plan
            </Link>
          </div>
        ) : null}
        <button type="button" className="op-ghost" onClick={() => void onLogout()}>
          Çıkış
        </button>
      </div>
    </main>
  )
}
