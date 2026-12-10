import { localized, type GuestLang } from '../lib/i18n'
import { useGuestLanguage } from '../lib/useGuestLanguage'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { GuestBrand, useGuestProfile } from '../components/GuestBranding'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useOnlineRevision } from '../lib/useOnlineRevision'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  checkInLoyalty,
  fetchLoyaltyMe,
  fetchVenueCapabilities,
  logoutLoyalty,
  requestLoyaltyOtp,
  verifyLoyaltyOtp,
  type LoyaltyAccount,
} from '../lib/api'

type Step = 'loading' | 'unavailable' | 'email' | 'code' | 'signed_in'

export function LoyaltyPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const servicePointId = params.get('sp')
  const profile = useGuestProfile()
  const language = useGuestLanguage(slug, Boolean(profile?.i18n), profile?.locale)
  const { lang } = language
  const l = (tr: string, en: string) => localized(lang, tr, en)
  const menuQs = servicePointId ? `?sp=${encodeURIComponent(servicePointId)}` : ''

  const [step, setStep] = useState<Step>('loading')
  const [venueName, setVenueName] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [account, setAccount] = useState<LoyaltyAccount | null>(null)
  const [checkInMsg, setCheckInMsg] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)

  const onlineRevision = useOnlineRevision()
  const initialized = useRef(false)
  useEffect(() => {
    if (initialized.current) return
    let cancelled = false
    void (async () => {
      try {
        const caps = await fetchVenueCapabilities(slug)
        if (cancelled) return
        if (!caps) {
          setStep('unavailable')
          return
        }
        setVenueName(caps.name)
        if (!caps.features.includes('loyalty')) {
          setStep('unavailable')
          return
        }
        const me = await fetchLoyaltyMe(slug)
        if (cancelled) return
        if (!me) {
          setStep('unavailable')
          return
        }
        initialized.current = true
        if (me.authenticated) {
          setAccount(me.account)
          setStep('signed_in')
        } else {
          setStep('email')
        }
      } catch {
        if (!cancelled) setStep('unavailable')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [slug, onlineRevision])

  async function onRequest(e: FormEvent) {
    e.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await requestLoyaltyOtp(slug, email)
      setStep('code')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'failed')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      const result = await verifyLoyaltyOtp(slug, email, code)
      setAccount(result.account)
      setStep('signed_in')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'failed')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  async function onCheckIn() {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setCheckInMsg(null)
    setError(null)
    try {
      const result = await checkInLoyalty(slug)
      setAccount(result.account)
      setCheckInMsg(
        result.credited,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'failed')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  async function onLogout() {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await logoutLoyalty(slug)
      setAccount(null)
      setCode('')
      setCheckInMsg(null)
      setStep('email')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'failed')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  if (step === 'loading') {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        <p className="guest__hint">{l('Yükleniyor…', 'Loading…')}</p>
      </main>
    )
  }

  if (step === 'unavailable') {
    return (
      <main className="guest guest--empty">
        <GuestBrand />
        {language.enabled && <LanguageSwitch {...language} />}
        <h1>{l('Sadakat kapalı', 'Loyalty unavailable')}</h1>
        <p className="guest__hint">{l('Bu mekan için sadakat / giriş açık değil.', 'Loyalty is not available at this venue.')}</p>
        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
            {l('Menüye dön', 'Back to menu')}
          </Link>
        </p>
      </main>
    )
  }

  if (step === 'signed_in' && account) {
    return (
      <main className="guest">
        <header className="guest__hero">
          <GuestBrand />
          {language.enabled && <LanguageSwitch {...language} />}
          <h1 className="guest__venue">{l('Sadakat', 'Loyalty')}</h1>
          <p className="guest__sub">{venueName} · {l('bağlı hesap', 'signed-in account')}</p>
        </header>
        <div className="guest-loyalty">
          <p className="guest-loyalty__email">{account.email}</p>
          <div className="guest-loyalty__balances" aria-label={l('Bakiye', 'Balance')}>
            <p>
              <span className="guest-loyalty__label">{l('Damga', 'Stamps')}</span>
              <strong>{account.stampsBalance}</strong>
            </p>
            <p>
              <span className="guest-loyalty__label">{l('Puan', 'Points')}</span>
              <strong>{account.pointsBalance}</strong>
            </p>
          </div>
          <p className="guest__hint">
            {l('Hoş geldin damgası + günlük check-in. Bağlı sipariş tamamlanınca +1 damga / +10 puan. Sipariş için giriş zorunlu değil.', 'Welcome stamp and daily check-in. Completed linked orders earn 1 stamp and 10 points. Sign-in is optional for orders.')}
          </p>
          {checkInMsg !== null ? <p className="guest-calls__msg">{checkInMsg ? l('Bugünkü damga eklendi.', 'Today’s stamp added.') : l('Bugün zaten damga aldınız.', 'You already received today’s stamp.')}</p> : null}
          {error ? <p className="guest-form__error" role="alert">{mapError(error, lang)}</p> : null}
          <button
            type="button"
            className="guest-form__submit"
            disabled={busy}
            onClick={() => void onCheckIn()}
          >
            {busy ? l('İşleniyor…', 'Processing…') : l('Bugün check-in', 'Check in today')}
          </button>
          <button
            type="button"
            className="guest-calls__btn"
            disabled={busy}
            onClick={() => void onLogout()}
          >
            {l('Çıkış yap', 'Sign out')}
          </button>
          <p className="guest__hint">
            <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
              {l('Menüye dön', 'Back to menu')}
            </Link>
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <GuestBrand />
        {language.enabled && <LanguageSwitch {...language} />}
        <h1 className="guest__venue">{l('Sadakat', 'Loyalty')}</h1>
        <p className="guest__sub">
          {venueName
            ? `${venueName} — ${l('isteğe bağlı e-posta doğrulama', 'optional email verification')}`
            : l('İsteğe bağlı e-posta doğrulama', 'Optional email verification')}
        </p>
      </header>

      {step === 'email' ? (
        <form className="guest-form" onSubmit={onRequest}>
          <label className="guest-form__field">
            <span>{l('E-posta', 'Email')}</span>
            <input
              type="email"
              disabled={busy}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              autoComplete="email"
            />
          </label>
          {error ? <p className="guest-form__error" role="alert">{mapError(error, lang)}</p> : null}
          <button className="guest-form__submit" type="submit" disabled={busy}>
            {busy ? l('Gönderiliyor…', 'Sending…') : l('Kod gönder', 'Send code')}
          </button>
          <p className="guest__hint">{l('Menü ve sipariş için giriş gerekmez.', 'No sign-in required to view the menu or order.')}</p>
        </form>
      ) : (
        <form className="guest-form" onSubmit={onVerify}>
          <p className="guest__hint">
            {l('Kod gönderildi:', 'Code sent to:')} <strong>{email}</strong>
          </p>
          <label className="guest-form__field">
            <span>{l('6 haneli kod', '6-digit code')}</span>
            <input
              type="text"
              inputMode="numeric"
              disabled={busy}
              pattern="\d{6}"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              autoComplete="one-time-code"
            />
          </label>
          {error ? <p className="guest-form__error" role="alert">{mapError(error, lang)}</p> : null}
          <button className="guest-form__submit" type="submit" disabled={busy || code.length !== 6}>
            {busy ? l('Doğrulanıyor…', 'Verifying…') : l('Doğrula', 'Verify')}
          </button>
          <button
            type="button"
            className="guest__link"
            style={{
              background: 'none',
              border: 0,
              padding: 0,
              cursor: 'pointer',
              font: 'inherit',
            }}
            disabled={busy}
            onClick={() => {
              setStep('email')
              setCode('')
              setError(null)
            }}
          >
            {l('E-postayı değiştir', 'Change email')}
          </button>
        </form>
      )}

      <p className="guest__hint">
        <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
          {l('Menüye dön', 'Back to menu')}
        </Link>
      </p>
    </main>
  )
}

function mapError(code: string, lang: GuestLang): string {
  const l = (tr: string, en: string) => localized(lang, tr, en)
  if (code === 'otp_rate_limited') return l('Çok fazla deneme. Biraz sonra tekrar deneyin.', 'Too many attempts. Try again later.')
  if (code === 'otp_locked') return l('Kod kilitlendi. Yeni kod isteyin.', 'Code locked. Request a new code.')
  if (code === 'otp_invalid' || code === 'invalid_code') return l('Kod hatalı. Tekrar deneyin.', 'Incorrect code. Try again.')
  if (code === 'otp_expired' || code === 'otp_not_found') return l('Kod süresi doldu. Yeniden isteyin.', 'Code expired. Request a new one.')
  if (code === 'invalid_email') return l('Geçerli bir e-posta girin.', 'Enter a valid email.')
  if (code === 'feature_not_entitled') return l('Sadakat bu planda açık değil.', 'Loyalty is not available on this plan.')
  if (code === 'unauthenticated') return l('Oturum gerekli. Tekrar giriş yapın.', 'Session required. Sign in again.')
  return l('İşlem başarısız. Lütfen tekrar deneyin.', 'Could not complete the action. Please try again.')
}
