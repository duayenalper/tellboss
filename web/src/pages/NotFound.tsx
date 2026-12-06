import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'

export function NotFound() {
  return (
    <section className="section">
      <Seo title="Sayfa bulunamadı" />
      <div className="container narrow">
        <p className="eyebrow">404</p>
        <h1 className="display display-lg">Sayfa bulunamadı</h1>
        <p className="lede">Aradığınız adres yok veya taşınmış olabilir.</p>
        <div className="hero__actions">
          <Link className="btn btn--primary" to="/">
            Ana sayfa
          </Link>
          <Link className="btn btn--ghost" to="/iletisim">
            İletişim
          </Link>
        </div>
      </div>
    </section>
  )
}
