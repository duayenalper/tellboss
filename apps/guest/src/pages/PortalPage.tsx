import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'

type Capabilities = {
  slug: string
  name: string
  vertical: string
  plan: string
  features: string[]
}

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

export function PortalPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  const qs = sp ? `?sp=${encodeURIComponent(sp)}` : ''
  const [caps, setCaps] = useState<Capabilities | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/capabilities`)
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'not_found' : 'load_failed')
        return (await res.json()) as Capabilities
      })
      .then((data) => {
        if (!cancelled) setCaps(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'load_failed')
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  if (error) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Portal bulunamadı</h1>
        <p className="guest__hint">Bağlantıyı kontrol edin.</p>
      </main>
    )
  }

  if (!caps) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <p className="guest__hint">Yükleniyor…</p>
      </main>
    )
  }

  const hasPortal = caps.features.includes('guest_portal')
  const hasMenu = caps.features.includes('menu')
  const hasFeedback = caps.features.includes('email_feedback')
  const hasRequests = caps.features.includes('room_requests')
  const hasRoomService = caps.features.includes('room_service')

  if (!hasPortal) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>{caps.name}</h1>
        <p className="guest__hint">Misafir portal bu planda açık değil.</p>
        {hasMenu ? (
          <p className="guest__hint">
            <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${qs}`}>
              Menüye git
            </Link>
          </p>
        ) : null}
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">{caps.name}</h1>
        <p className="guest__sub">Misafir portalı · {caps.plan}</p>
      </header>

      <nav className="guest-portal" aria-label="Portal">
        {hasRoomService ? (
          <Link
            className="guest-portal__link"
            to={`/m/${encodeURIComponent(slug)}/room-service${qs}`}
          >
            Oda servisi
          </Link>
        ) : null}
        {hasMenu ? (
          <Link className="guest-portal__link" to={`/m/${encodeURIComponent(slug)}${qs}`}>
            Menü
          </Link>
        ) : null}
        {hasRequests ? (
          <Link
            className="guest-portal__link"
            to={`/m/${encodeURIComponent(slug)}/request${qs}`}
          >
            Oda isteği
          </Link>
        ) : null}
        {hasFeedback ? (
          <Link
            className="guest-portal__link"
            to={`/m/${encodeURIComponent(slug)}/feedback${qs}`}
          >
            Geri bildirim
          </Link>
        ) : null}
      </nav>
    </main>
  )
}
