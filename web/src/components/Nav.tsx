import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { solutions } from '../data/site'

const links = [
  { to: '/ozellikler', label: 'Özellikler' },
  { to: '/fiyatlandirma', label: 'Fiyatlandırma' },
  { to: '/menu-araci', label: 'Menü aracı' },
  { to: '/demo', label: 'Demo' },
  { to: '/blog', label: 'Blog' },
  { to: '/iletisim', label: 'İletişim' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)
  const [solutionsPinned, setSolutionsPinned] = useState(false)

  function closeSolutions() {
    setSolutionsOpen(false)
    setSolutionsPinned(false)
  }

  function toggleSolutions() {
    const next = !solutionsPinned
    setSolutionsPinned(next)
    setSolutionsOpen(next)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <div className="container nav__inner">
        <Link className="wordmark" to="/" aria-label="TellBoss" onClick={() => setMenuOpen(false)}>
          Tell<span>Boss</span>
        </Link>

        <nav className="nav__links" aria-label="Ana menü">
          {links.slice(0, 3).map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
          <div
            className="nav__dd"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={(e) => {
              if (!solutionsPinned && !e.currentTarget.contains(document.activeElement)) closeSolutions()
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) closeSolutions()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                closeSolutions()
                e.currentTarget.querySelector('button')?.focus()
              }
            }}
          >
            <button type="button" className="nav__dd-btn" aria-expanded={solutionsOpen} aria-controls="desktop-solutions" onClick={toggleSolutions}>
              Çözümler
            </button>
            {solutionsOpen ? (
              <div className="nav__dd-panel" id="desktop-solutions">
                {solutions.map((s) => (
                  <Link key={s.slug} to={`/cozumler/${s.slug}`} onClick={closeSolutions}>
                    {s.title}
                  </Link>
                ))}
                <Link to="/karsilastirma/manuel" onClick={closeSolutions}>Manuel vs TellBoss</Link>
              </div>
            ) : null}
          </div>
          {links.slice(3).map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav__right">
          <Link className="nav__login" to="/fiyatlandirma">
            Paketler
          </Link>
          <Link className="btn btn--primary nav__cta" to="/menu-araci">
            Ücretsiz menü
          </Link>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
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
            <p className="nav__sheet-label">Çözümler</p>
            {solutions.map((s) => (
              <Link key={s.slug} to={`/cozumler/${s.slug}`} onClick={() => setMenuOpen(false)}>
                {s.title}
              </Link>
            ))}
            <Link to="/karsilastirma/manuel" onClick={() => setMenuOpen(false)}>
              Manuel vs TellBoss
            </Link>
            <p className="nav__sheet-label">Başla</p>
            <Link className="btn btn--primary" to="/menu-araci" onClick={() => setMenuOpen(false)}>
              Ücretsiz menü
            </Link>
            <Link className="btn btn--ghost" to="/giris?paket=plus" onClick={() => setMenuOpen(false)}>
              Plus başvur
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
