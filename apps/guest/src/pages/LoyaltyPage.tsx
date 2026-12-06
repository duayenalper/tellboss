import { useEffect, useState, type FormEvent } from 'react'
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
  const menuQs = servicePointId ? `?sp=${encodeURIComponent(servicePointId)}` : ''

  const [step, setStep] = useState<Step>('loading')
  const [venueName, setVenueName] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [account, setAccount] = useState<LoyaltyAccount | null>(null)
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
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
        if (me?.authenticated) {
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
  }, [slug])

  async function onRequest(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await requestLoyaltyOtp(slug, email)
      setStep('code')
    } catch (err) {
      setError(mapError(err))
    } finally {
      setBusy(false)
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await verifyLoyaltyOtp(slug, email, code)
      setAccount(result.account)
      setStep('signed_in')
    } catch (err) {
      setError(mapError(err))
    } finally {
      setBusy(false)
    }
  }

  async function onCheckIn() {
    setBusy(true)
    setCheckInMsg(null)
    setError(null)
    try {
      const result = await checkInLoyalty(slug)
      setAccount(result.account)
      setCheckInMsg(
        result.credited ? 'Bugünkü damga eklendi.' : 'Bugün zaten damga aldınız.',
      )
    } catch (err) {
      setError(mapError(err))
    } finally {
      setBusy(false)
    }
  }

  async function onLogout() {
    setBusy(true)
    await logoutLoyalty(slug)
    setAccount(null)
    setCode('')
    setCheckInMsg(null)
    setStep('email')
    setBusy(false)
  }

  if (step === 'loading') {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <p className="guest__hint">Yükleniyor…</p>
      </main>
    )
  }

  if (step === 'unavailable') {
    return (
      <main className="guest guest--empty">
        <p className="guest__brand">TellBoss</p>
        <h1>Sadakat kapalı</h1>
        <p className="guest__hint">Bu mekan için sadakat / giriş açık değil.</p>
        <p className="guest__hint">
          <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
            Menüye dön
          </Link>
        </p>
      </main>
    )
  }

  if (step === 'signed_in' && account) {
    return (
      <main className="guest">
        <header className="guest__hero">
          <p className="guest__brand">TellBoss</p>
          <h1 className="guest__venue">Sadakat</h1>
          <p className="guest__sub">{venueName} · bağlı hesap</p>
        </header>
        <div className="guest-loyalty">
          <p className="guest-loyalty__email">{account.email}</p>
          <div className="guest-loyalty__balances" aria-label="Bakiye">
            <p>
              <span className="guest-loyalty__label">Damga</span>
              <strong>{account.stampsBalance}</strong>
            </p>
            <p>
              <span className="guest-loyalty__label">Puan</span>
              <strong>{account.pointsBalance}</strong>
            </p>
          </div>
          <p className="guest__hint">
            Hoş geldin damgası + günlük check-in. Bağlı sipariş tamamlanınca +1 damga / +10
            puan. Sipariş için giriş zorunlu değil.
          </p>
          {checkInMsg ? <p className="guest-calls__msg">{checkInMsg}</p> : null}
          {error ? <p className="guest-form__error">{error}</p> : null}
          <button
            type="button"
            className="guest-form__submit"
            disabled={busy}
            onClick={() => void onCheckIn()}
          >
            {busy ? 'İşleniyor…' : 'Bugün check-in'}
          </button>
          <button
            type="button"
            className="guest-calls__btn"
            disabled={busy}
            onClick={() => void onLogout()}
          >
            Çıkış yap
          </button>
          <p className="guest__hint">
            <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
              Menüye dön
            </Link>
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="guest">
      <header className="guest__hero">
        <p className="guest__brand">TellBoss</p>
        <h1 className="guest__venue">Sadakat</h1>
        <p className="guest__sub">
          {venueName
            ? `${venueName} — isteğe bağlı e-posta doğrulama`
            : 'İsteğe bağlı e-posta doğrulama'}
        </p>
      </header>

      {step === 'email' ? (
        <form className="guest-form" onSubmit={onRequest}>
          <label className="guest-form__field">
            <span>E-posta</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              autoComplete="email"
            />
          </label>
          {error ? <p className="guest-form__error">{error}</p> : null}
          <button className="guest-form__submit" type="submit" disabled={busy}>
            {busy ? 'Gönderiliyor…' : 'Kod gönder'}
          </button>
          <p className="guest__hint">Menü ve sipariş için giriş gerekmez.</p>
        </form>
      ) : (
        <form className="guest-form" onSubmit={onVerify}>
          <p className="guest__hint">
            Kod <strong>{email}</strong> adresine gönderildi.
          </p>
          <label className="guest-form__field">
            <span>6 haneli kod</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              autoComplete="one-time-code"
            />
          </label>
          {error ? <p className="guest-form__error">{error}</p> : null}
          <button className="guest-form__submit" type="submit" disabled={busy || code.length !== 6}>
            {busy ? 'Doğrulanıyor…' : 'Doğrula'}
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
            E-postayı değiştir
          </button>
        </form>
      )}

      <p className="guest__hint">
        <Link className="guest__link" to={`/m/${encodeURIComponent(slug)}${menuQs}`}>
          Menüye dön
        </Link>
      </p>
    </main>
  )
}

function mapError(err: unknown): string {
  const code = err instanceof Error ? err.message : 'failed'
  if (code === 'otp_rate_limited') return 'Çok fazla deneme. Biraz sonra tekrar deneyin.'
  if (code === 'otp_locked') return 'Kod kilitlendi. Yeni kod isteyin.'
  if (code === 'otp_invalid' || code === 'invalid_code') return 'Kod hatalı. Tekrar deneyin.'
  if (code === 'otp_expired' || code === 'otp_not_found') return 'Kod süresi doldu. Yeniden isteyin.'
  if (code === 'invalid_email') return 'Geçerli bir e-posta girin.'
  if (code === 'feature_not_entitled') return 'Sadakat bu planda açık değil.'
  if (code === 'unauthenticated') return 'Oturum gerekli. Tekrar giriş yapın.'
  return 'İşlem başarısız. Lütfen tekrar deneyin.'
}
