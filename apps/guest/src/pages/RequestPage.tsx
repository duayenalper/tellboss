import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { localized } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { useRef, useState, type FormEvent } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ServiceReturnLink } from '../components/HotelServiceLinks'
import { useVenueCapabilities } from '../lib/guestNavigation'
import { newIdempotencyKey, submitRoomRequest } from '../lib/api'

const KINDS = [
  { value: 'housekeeping', label: 'Kat hizmetleri' },
  { value: 'frontdesk', label: 'Resepsiyon' },
  { value: 'maintenance', label: 'Teknik' },
  { value: 'amenity', label: 'Oda malzemeleri' },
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
  const profile = useGuestProfile()
  const language = useGuestLanguage(slug, caps?.features.includes('i18n') === true, caps?.locale)
  const { lang } = language
  const l = (tr: string, en: string) => localized(lang, tr, en)
  const features = caps?.features ?? []
  const [kind, setKind] = useState<(typeof KINDS)[number]['value']>('housekeeping')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (pending.current || done) return
    if (!servicePointId) {
      setError('missing_qr')
      return
    }
    const payload = { servicePointId, body: body.trim(), kind }
    if (payload.body.length < 2) { setError('invalid_body'); return }
    const fingerprint = JSON.stringify(payload)
    if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: newIdempotencyKey() }
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await submitRoomRequest(slug, payload, attempt.current.key)
      setDone(true)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'submit_failed'
      setError(code)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  if (loading) return <main className="guest guest--empty"><p className="guest__hint">{l('Yükleniyor…', 'Loading…')}</p></main>
  if (!features.includes('room_requests')) return <main className="guest guest--empty"><h1>{l('Oda isteği kapalı', 'Room requests unavailable')}</h1><p className="guest__hint">{caps ? l('Bu planda oda isteği açık değil.', 'Room requests are not available on this plan.') : l('Hizmet bilgisi alınamadı. Bağlantıyı kontrol edin.', 'Could not load services. Check your connection.')}</p><ServiceReturnLink slug={slug} sp={servicePointId} features={features} lang={lang} /></main>

  if (done) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{l('İstek alındı', 'Request received')}</h1>
        <p className="guest__hint">{l('Ekibimiz en kısa sürede ilgilenecek.', 'Our team will assist you shortly.')}</p>
        {profile?.tableLabel && <p className="guest__hint">{l('Hizmet noktası', 'Service point')}: {profile.tableLabel}</p>}
        <p className="guest__hint">
          <ServiceReturnLink slug={slug} sp={servicePointId} features={features} lang={lang} />
        </p>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        {language.enabled && <LanguageSwitch {...language} />}
        <GuestBrand />
        <h1 className="guest__venue">{l('Oda isteği', 'Room request')}</h1>
        <p className="guest__sub">{l('Kat, resepsiyon veya teknik destek.', 'Housekeeping, front desk or maintenance.')}{profile?.tableLabel ? ` · ${profile.tableLabel}` : ''}</p>
      </header>

      <form className="guest-form" onSubmit={onSubmit}>
        <label className="guest-form__field">
          <span>{l('Tür', 'Type')}</span>
          <select aria-label={l('Tür', 'Type')} disabled={busy} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {localized(lang, k.label, { housekeeping: 'Housekeeping', frontdesk: 'Front desk', maintenance: 'Maintenance', amenity: 'Amenity', other: 'Other' }[k.value])}
              </option>
            ))}
          </select>
        </label>

        <label className="guest-form__field">
          <span>{l('Mesaj', 'Message')}</span>
          <textarea
            aria-label={l('Mesaj', 'Message')}
            disabled={busy}
            required
            minLength={2}
            maxLength={2000}
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={l('Örn. ekstra havlu, Klima çalışmıyor…', 'E.g. extra towels, air conditioning issue…')}
          />
        </label>

        {error ? <p className="guest-form__error" role="alert">{error === 'invalid_body' ? l('Lütfen en az iki karakterlik mesaj girin.', 'Enter a message of at least two characters.') : error === 'missing_qr' ? l('Oda bağlantısı eksik. QR üzerinden tekrar deneyin.', 'Room link missing. Please scan the QR again.') : error === 'feature_not_entitled' ? l('Bu planda oda isteği kapalı.', 'Room requests are unavailable on this plan.') : error === 'invalid_service_point' ? l('Oda bulunamadı.', 'Room not found.') : l('Gönderilemedi. Lütfen tekrar deneyin.', 'Could not send. Please try again.')}</p> : null}

        <button className="guest-form__submit" type="submit" disabled={busy}>
          {busy ? l('Gönderiliyor…', 'Sending…') : l('Gönder', 'Send')}
        </button>

        <p className="guest__hint">
          <ServiceReturnLink slug={slug} sp={servicePointId} features={features} lang={lang} />
        </p>
      </form>
    </main>
  )
}
