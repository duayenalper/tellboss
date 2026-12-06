import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'

export function Auth({ mode }: { mode: 'giris' | 'kayit' }) {
  const isLogin = mode === 'giris'
  return (
    <section className="section auth">
      <div className="container auth__card">
        <Reveal>
          <p className="wordmark">
            Tell<span>Boss</span>
          </p>
          <h1 className="display display-lg">{isLogin ? 'Giriş' : 'Ücretsiz dene'}</h1>
          <p className="lede">
            {isLogin
              ? 'Hesabınıza giriş kabuğu. Canlı auth bağlanınca burada çalışacak.'
              : 'Pilot kayıt kabuğu. Kart gerekmez. Canlı API bağlanınca aktifleşecek.'}
          </p>
          <form
            className="auth__form"
            onSubmit={(e) => {
              e.preventDefault()
            }}
          >
            <label>
              E-posta
              <input type="email" name="email" placeholder="otel@ornek.com" required />
            </label>
            <label>
              Şifre
              <input type="password" name="password" placeholder="••••••••" required minLength={6} />
            </label>
            <button className="btn btn--primary" type="submit">
              {isLogin ? 'Giriş yap' : 'Hesap oluştur'}
            </button>
          </form>
          <p className="center-note">
            {isLogin ? (
              <>
                Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
              </>
            ) : (
              <>
                Zaten hesabınız var mı? <Link to="/giris">Giriş yapın</Link>
              </>
            )}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
