import { useState, type FormEvent } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ServiceReturnLink } from '../components/HotelServiceLinks'
import { useVenueCapabilities } from '../lib/guestNavigation'
import { submitRoomRequest } from '../lib/api'

const KINDS = [
  { value: 'housekeeping', label: 'Kat hizmetleri' },
  { value: 'frontdesk', label: 'Resepsiyon' },
  { value: 'maintenance', label: 'Teknik' },
  { value: 'amenity', label: 'Amenity' },
  { value: 'other', label: 'Diğer' },
] as const

export function RequestPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  return <RequestContent key={JSON.stringify([slug, servicePointId])} slug={slug} servicePointId={servicePointId} />
}

function RequestContent({ slug, servicePointId }: { slug: string; servicePointId: string | null }) {
  const { caps, loading } = useVenueCapabilities(slug)
  const features = caps?.features ?? []
  const [kind, setKind] = useState<(typeof KINDS)[number]['value']>('housekeeping')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!servicePointId) {
      setError('Oda bağlantısı eksik. QR üzerinden tekrar deneyin.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await submitRoomRequest(slug, {
        servicePointId,
        body,
        kind,
      })
      setDone(true)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'submit_failed'
      setError(
        code === 'feature_not_entitled'
          ? 'Bu planda oda isteği kapalı.'
          : code === 'invalid_service_point'
            ? 'Oda bulunamadı.'
            : 'Gönderilemedi. Lütfen tekrar deneyin.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <main className="guest guest--empty"><p className="guest__hint">Yükleniyor…</p></main>
  if (!features.includes('room_requests')) return <main className="guest guest--empty"><h1>Oda isteği kapalı</h1><p className="guest__hint">{caps ? 'Bu planda oda isteği açık değil.' : 'Hizmet bilgisi alınamadı. Bağlantıyı kontrol edin.'}</p><ServiceReturnLink slug={slug} sp={servicePointId} features={features} /></main>

  if (done) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>İstek alındı</h1>
        <p className="guest__hint">Ekibimiz en kısa sürede ilgilenecek.</p>
        <p className="guest__hint">
          <ServiceReturnLink slug={slug} sp={servicePointId} features={features} />
        </p>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">Oda isteği</h1>
        <p className="guest__sub">Kat, resepsiyon veya teknik destek.</p>
      </header>

      <form className="guest-form" onSubmit={onSubmit}>
        <label className="guest-form__field">
          <span>Tür</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>

        <label className="guest-form__field">
          <span>Mesaj</span>
          <textarea
            required
            minLength={2}
            maxLength={2000}
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Örn. ekstra havlu, Klima çalışmıyor…"
          />
        </label>

        {error ? <p className="guest-form__error">{error}</p> : null}

        <button className="guest-form__submit" type="submit" disabled={busy}>
          {busy ? 'Gönderiliyor…' : 'Gönder'}
        </button>

        <p className="guest__hint">
          <ServiceReturnLink slug={slug} sp={servicePointId} features={features} />
        </p>
      </form>
    </main>
  )
}
