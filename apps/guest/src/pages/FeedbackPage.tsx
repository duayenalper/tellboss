import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { submitFeedback } from '../lib/api'

export function FeedbackPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  const [body, setBody] = useState('')
  const [rating, setRating] = useState<number | ''>('')
  const [email, setEmail] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await submitFeedback(slug, {
        body,
        rating: rating === '' ? undefined : rating,
        contactEmail: email || undefined,
        servicePointId,
        website: honeypot,
      })
      setDone(true)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'submit_failed'
      setError(
        code === 'rate_limited'
          ? 'Çok fazla deneme. Biraz sonra tekrar deneyin.'
          : code === 'venue_not_found'
            ? 'Bu mekan için geri bildirim kapalı.'
            : 'Gönderilemedi. Lütfen tekrar deneyin.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Teşekkürler</h1>
        <p className="guest__hint">Mesajınız iletildi.</p>
        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${servicePointId ? `?sp=${servicePointId}` : ''}`}>
            Menüye dön
          </Link>
        </p>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">Geri bildirim</h1>
        <p className="guest__sub">Deneyiminizi kısaca yazın — isteğe bağlı puan.</p>
      </header>

      <form className="guest-form" onSubmit={onSubmit}>
        <label className="guest-form__field">
          <span>Mesaj</span>
          <textarea
            required
            minLength={3}
            maxLength={2000}
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Ne iyiydi, ne iyileştirilebilir?"
          />
        </label>

        <fieldset className="guest-form__rating">
          <legend>Puan (isteğe bağlı)</legend>
          <div className="guest-form__stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={rating === n ? 'is-active' : undefined}
                aria-pressed={rating === n}
                onClick={() => setRating(rating === n ? '' : n)}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="guest-form__field">
          <span>E-posta (isteğe bağlı)</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yanit@ornek.com"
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

        {error ? <p className="guest-form__error">{error}</p> : null}

        <button className="guest-form__submit" type="submit" disabled={busy}>
          {busy ? 'Gönderiliyor…' : 'Gönder'}
        </button>

        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${servicePointId ? `?sp=${servicePointId}` : ''}`}>
            Menüye dön
          </Link>
        </p>
      </form>
    </main>
  )
}
