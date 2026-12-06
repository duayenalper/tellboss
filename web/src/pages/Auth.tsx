import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

export function Auth({ mode }: { mode: 'giris' | 'kayit' }) {
  const isLogin = mode === 'giris'
  return (
    <section className="section auth">
      <Seo title={isLogin ? 'Giriş' : 'Kayıt'} />
      <div className="container auth__card">
        <Reveal>
          <p className="wordmark">
            Tell<span>Boss</span>
          </p>
          <h1 className="display display-lg">{isLogin ? 'Hesabınıza giriş yapın' : 'Pilot hesabı oluşturun'}</h1>
          <p className="lede">
            {isLogin
              ? 'E-posta ve şifrenizle panele geçin. Hesabınız yoksa ücretsiz pilot kaydı açabilirsiniz.'
              : 'Kart gerekmez. E-posta ve şifre ile başlayın; ardından departmanlarınızı ekleyip ilk talebi açın.'}
          </p>
          <form
            className="auth__form"
            onSubmit={(e) => {
              e.preventDefault()
            }}
          >
            {!isLogin ? (
              <label>
                Otel / işletme adı
                <input type="text" name="hotel" placeholder="Örn. Sahil Butik Otel" required />
              </label>
            ) : null}
            <label>
              E-posta
              <input type="email" name="email" placeholder="otel@ornek.com" required />
            </label>
            <label>
              Şifre
              <input type="password" name="password" placeholder="En az 6 karakter" required minLength={6} />
            </label>
            <button className="btn btn--primary" type="submit">
              {isLogin ? 'Giriş yap' : 'Hesabı oluştur'}
            </button>
          </form>
          <p className="auth__note">
            Form şu an arayüz hazırlığıdır. Canlı kimlik doğrulama bağlandığında aynı ekrandan panele geçiş açılacak.
            Acil erişim için <a href="mailto:hello@tellboss.app">hello@tellboss.app</a> yazın.
          </p>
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
