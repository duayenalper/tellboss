import { Link } from 'react-router-dom'
import { CONTACT_EMAIL, legalPages, solutions } from '../data/site'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Link className="wordmark" to="/">
            Tell<span>Boss</span>
          </Link>
          <p className="footer__blurb">Kafe ve otel için hesapsız QR sipariş + misafir istekleri. Ödeme almayız.</p>
        </div>

        <div>
          <h3>Ürün</h3>
          <Link to="/ozellikler">Özellikler</Link>
          <Link to="/fiyatlandirma">Fiyatlandırma</Link>
          <Link to="/menu-araci">Menü aracı</Link>
          <Link to="/demo">Demo</Link>
          <Link to="/guncellemeler">Güncellemeler</Link>
          <Link to="/hakkimizda">Hakkımızda</Link>
        </div>

        <div>
          <h3>Çözümler</h3>
          {solutions.map((s) => (
            <Link key={s.slug} to={`/cozumler/${s.slug}`}>
              {s.title}
            </Link>
          ))}
        </div>

        <div>
          <h3>Destek</h3>
          <Link to="/iletisim">İletişim</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <Link to="/blog">Blog</Link>
          <Link to="/karsilastirma/manuel">Karşılaştırma</Link>
        </div>

        <div>
          <h3>Yasal</h3>
          {legalPages.map((p) => (
            <Link key={p.slug} to={`/yasal/${p.slug}`}>
              {p.title}
            </Link>
          ))}
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} TellBoss</span>
        <span>Standart ücretsiz · Üyelik yok</span>
      </div>
    </footer>
  )
}
