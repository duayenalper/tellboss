import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/ozellikler', label: 'Özellikler' },
  { to: '/fiyatlandirma', label: 'Fiyatlandırma' },
  { to: '/demo', label: 'Demo' },
  { to: '/cozumler/misafir-portali', label: 'Çözümler' },
  { to: '/blog', label: 'Blog' },
  { to: '/iletisim', label: 'İletişim' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <div className="container nav__inner">
        <Link className="wordmark" to="/" aria-label="TellBoss">
          Tell<span>Boss</span>
        </Link>

        <nav className="nav__links" aria-label="Ana menü">
          {links.map((link) =>
            link.label === 'Çözümler' ? (
              <div
                key={link.to}
                className="nav__dd"
                onMouseEnter={() => setSolutionsOpen(true)}
                onMouseLeave={() => setSolutionsOpen(false)}
              >
                <button type="button" className="nav__dd-btn" aria-expanded={solutionsOpen}>
                  Çözümler
                </button>
                {solutionsOpen ? (
                  <div className="nav__dd-panel">
                    <Link to="/cozumler/misafir-portali">Misafir portali</Link>
                    <Link to="/cozumler/front-office">Front office</Link>
                    <Link to="/cozumler/departman-paneli">Departman paneli</Link>
                    <Link to="/cozumler/geri-bildirim">Geri bildirim</Link>
                    <Link to="/cozumler/operasyon-katmani">Operasyon katmanı</Link>
                    <Link to="/karsilastirma/manuel">Manuel vs TellBoss</Link>
                  </div>
                ) : null}
              </div>
            ) : (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="nav__right">
          <Link className="nav__login" to="/giris">
            Giriş
          </Link>
          <Link className="btn btn--primary nav__cta" to="/kayit">
            Ücretsiz dene
          </Link>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="nav__sheet" id="mobile-menu">
          <div className="container nav__sheet-inner">
            {links.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link to="/cozumler/front-office" onClick={() => setMenuOpen(false)}>
              Front office
            </Link>
            <Link to="/giris" onClick={() => setMenuOpen(false)}>
              Giriş
            </Link>
            <Link to="/kayit" onClick={() => setMenuOpen(false)}>
              Ücretsiz dene
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
