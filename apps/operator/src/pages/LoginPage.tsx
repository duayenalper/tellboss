import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchMe, login } from '../lib/api'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email.trim(), password)
      const me = await fetchMe()
      const hit = me.memberships.find((m) => m.venueId)
      if (!hit?.venueId) {
        setError('Bu hesapta venue üyeliği yok. Founder seed ile venueId gerekir.')
        return
      }
      navigate(`/board/${hit.venueId}`, { replace: true })
    } catch {
      setError('Giriş başarısız. E-posta veya şifreyi kontrol edin.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="op op--center">
      <form className="op-login" onSubmit={onSubmit}>
        <p className="op-brand">TellBoss</p>
        <h1>Operator</h1>
        <p className="op-sub">Mutfak / servis tahtası</p>
        <label>
          <span>E-posta</span>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          <span>Şifre</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error ? <p className="op-error">{error}</p> : null}
        <button type="submit" disabled={busy}>
          {busy ? 'Giriş…' : 'Giriş yap'}
        </button>
      </form>
    </main>
  )
}
