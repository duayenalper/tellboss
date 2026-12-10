import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { useVenueCapabilities } from '../lib/guestNavigation'
import { localized } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { submitFeedback } from '../lib/api'

export function FeedbackPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  return <FeedbackContent key={JSON.stringify([slug, servicePointId])} slug={slug} servicePointId={servicePointId} />
}

function FeedbackContent({ slug, servicePointId }: { slug: string; servicePointId: string | null }) {
  const { caps } = useVenueCapabilities(slug)
  const profile = useGuestProfile()
  const language = useGuestLanguage(slug, caps?.features.includes('i18n') === true, caps?.locale)
  const { lang } = language
  const l = (tr: string, en: string) => localized(lang, tr, en)
  const [body, setBody] = useState('')
  const [rating, setRating] = useState<number | ''>('')
  const [email, setEmail] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (pending.current || done) return
    if (body.trim().length < 3) { setError('invalid_body'); return }
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await submitFeedback(slug, {
        body: body.trim(),
        rating: rating === '' ? undefined : rating,
        contactEmail: email || undefined,
        servicePointId,
        website: honeypot,
      })
      setDone(true)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'submit_failed'
      setError(code)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  if (done) {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <h1>{l('Teşekkürler', 'Thank you')}</h1>
        <p className="guest__hint">{l('Mesajınız iletildi.', 'Your message was sent.')}{profile?.tableLabel ? ` · ${profile.tableLabel}` : ''}</p>
        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${servicePointId ? `?sp=${servicePointId}` : ''}`}>
            {l('Menüye dön', 'Back to menu')}
          </Link>
        </p>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        {language.enabled && <LanguageSwitch {...language} />}
        <GuestBrand />
        <h1 className="guest__venue">{l('Geri bildirim', 'Feedback')}</h1>
        <p className="guest__sub">{l('Deneyiminizi kısaca yazın — isteğe bağlı puan.', 'Tell us about your experience — rating optional.')}{profile?.tableLabel ? ` · ${profile.tableLabel}` : ''}</p>
      </header>

      <form className="guest-form" onSubmit={onSubmit}>
        <label className="guest-form__field">
          <span>{l('Mesaj', 'Message')}</span>
          <textarea
            required
            disabled={busy}
            minLength={3}
            maxLength={2000}
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={l('Ne iyiydi, ne iyileştirilebilir?', 'What went well? What could be improved?')}
          />
        </label>

        <fieldset className="guest-form__rating">
          <legend>{l('Puan (isteğe bağlı)', 'Rating (optional)')}</legend>
          <div className="guest-form__stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={rating === n ? 'is-active' : undefined}
                aria-pressed={rating === n}
                disabled={busy}
                onClick={() => setRating(rating === n ? '' : n)}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="guest-form__field">
          <span>{l('E-posta (isteğe bağlı)', 'Email (optional)')}</span>
          <input
            type="email"
            disabled={busy}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={l('yanit@ornek.com', 'reply@example.com')}
            autoComplete="email"
          />
        </label>

        {/* honeypot */}
        <label className="guest-form__hp" aria-hidden="true">
          <span>Website</span>
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>

        {error ? <p className="guest-form__error" role="alert">{error === 'invalid_body' ? l('Lütfen en az üç karakterlik mesaj girin.', 'Enter a message of at least three characters.') : error === 'rate_limited' ? l('Çok fazla deneme. Biraz sonra tekrar deneyin.', 'Too many attempts. Please try again later.') : error === 'venue_not_found' || error === 'feature_not_entitled' ? l('Bu mekan için geri bildirim kapalı.', 'Feedback is unavailable for this venue.') : l('Gönderilemedi. Lütfen tekrar deneyin.', 'Could not send. Please try again.')}</p> : null}

        <button className="guest-form__submit" type="submit" disabled={busy}>
          {busy ? l('Gönderiliyor…', 'Sending…') : l('Gönder', 'Send')}
        </button>

        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${servicePointId ? `?sp=${servicePointId}` : ''}`}>
            {l('Menüye dön', 'Back to menu')}
          </Link>
        </p>
      </form>
    </main>
  )
}
