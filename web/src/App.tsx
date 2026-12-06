import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './App.css'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1800&q=80'

const springIn = { type: 'spring' as const, bounce: 0, duration: 0.45 }

const oldWays = [
  { title: 'Dağınık kanallar', text: 'WhatsApp, notlar ve mailler arasında talep kayboluyor.' },
  { title: 'Yanlış yön', text: 'İş ilgili ekibe değil, eline gelene düşüyor.' },
  { title: 'Görünmeyen durum', text: 'Cevap geldi mi, kim bakıyor — kimse emin değil.' },
]

const newWays = [
  { title: 'Tek kayıt', text: 'Her talep tek yerde başlar ve orada kapanır.' },
  { title: 'Net yönlendirme', text: 'İçerik doğru departmana veya çalışana gider.' },
  { title: 'Cevap döngüsü', text: 'Yanıt sisteme işlenir; takip görünür kalır.' },
]

const steps = [
  { n: '01', title: 'Yaz', text: 'Misafir veya front desk talebi bırakır.' },
  { n: '02', title: 'Yönlendir', text: 'İçerik okunur, doğru kişiye düşer.' },
  { n: '03', title: 'Yanıtla', text: 'Çalışanın cevabı aynı kayda bağlanır.' },
]

const plans = [
  {
    id: 'pilot',
    name: 'Pilot',
    price: 'Ücretsiz',
    detail: 'Tek otel, temel akış',
    points: ['Talep oluşturma', 'Departman yönlendirme', 'Durum takibi'],
    featured: true,
  },
  {
    id: 'ops',
    name: 'Operasyon',
    price: 'Yakında',
    detail: 'Kanal + otomasyon',
    points: ['Mail / WhatsApp', 'Otomatik yönlendirme', 'Cevap yakalama'],
  },
  {
    id: 'chain',
    name: 'Zincir',
    price: 'Özel',
    detail: 'Çok otelli yapılar',
    points: ['Merkezi yönetim', 'Raporlama', 'Öncelikli destek'],
  },
]

const faqs = [
  {
    q: 'TellBoss ne yapar?',
    a: 'Otel taleplerini alır, doğru kişiye yönlendirir ve cevabı tek kayıtta toplar.',
  },
  {
    q: 'Kim kullanır?',
    a: 'Otel sahibi, front desk ve departman ekipleri aynı akışta buluşur.',
  },
  {
    q: 'Mail ve WhatsApp?',
    a: 'Yol haritasında. Önce sağlam kayıt ve yönlendirme, sonra kanallar.',
  },
]

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...springIn, delay }}
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [plan, setPlan] = useState('pilot')
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="page">
      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <div className="container nav__inner">
          <a className="wordmark" href="#top" aria-label="TellBoss">
            Tell<span>Boss</span>
          </a>
          <nav className="nav__links" aria-label="Bölümler">
            <a href="#neden">Neden</a>
            <a href="#akis">Akış</a>
            <a href="#planlar">Planlar</a>
            <a href="#sss">SSS</a>
          </nav>
          <div className="nav__right">
            <a className="btn btn--primary nav__cta" href="#basla">
              Pilot başlat
            </a>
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
              <a href="#neden" onClick={() => setMenuOpen(false)}>
                Neden
              </a>
              <a href="#akis" onClick={() => setMenuOpen(false)}>
                Akış
              </a>
              <a href="#planlar" onClick={() => setMenuOpen(false)}>
                Planlar
              </a>
              <a href="#sss" onClick={() => setMenuOpen(false)}>
                SSS
              </a>
              <a href="#basla" onClick={() => setMenuOpen(false)}>
                Pilot başlat
              </a>
            </div>
          </div>
        ) : null}
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__stage">
            <motion.div
              className="hero__copy"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springIn}
            >
              <p className="wordmark wordmark--hero">
                Tell<span>Boss</span>
              </p>
              <h1 className="display display-xl">
                Talebi doğru kişiye ulaştır.
              </h1>
              <p className="lede">
                Oteller için sakin bir yönlendirme katmanı. Mesajı al, ilgili ekibe ver, cevabı tek kayıtta tut.
              </p>
              <div className="hero__actions">
                <a className="btn btn--primary" href="#basla">
                  Pilot başlat
                </a>
                <a className="btn btn--ghost" href="#akis">
                  Akışı gör
                </a>
              </div>
            </motion.div>

            <motion.div
              className="hero__visual"
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...springIn, delay: 0.08 }}
            >
              <div className="hero__photo">
                <img src={HERO_IMAGE} alt="" />
                <div className="hero__photo-veil" />
              </div>
              <aside className="signal-rail" aria-hidden="true">
                <div className="signal-rail__item is-live">
                  <span className="signal-dot" />
                  <div>
                    <strong>Oda 214 · Klima</strong>
                    <p>Teknik Servis</p>
                  </div>
                </div>
                <div className="signal-rail__item">
                  <div>
                    <strong>Oda 118 · Temizlik</strong>
                    <p>Kat Hizmetleri</p>
                  </div>
                </div>
              </aside>
            </motion.div>
          </div>
        </section>

        <section className="section why" id="neden">
          <div className="container">
            <Reveal className="section-head">
              <p className="eyebrow">Neden TellBoss</p>
              <h2 className="display display-lg">Karmaşa yerine net sinyal</h2>
              <p className="lede">Bir talep bir yere gider. Cevap geri döner. Kayıt kaybolmaz.</p>
            </Reveal>

            <div className="pair">
              <Reveal delay={0.04} className="pair__pane pair__pane--muted">
                <h3>Şimdi</h3>
                <ul>
                  {oldWays.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="pair__pane pair__pane--signal">
                <h3>TellBoss</h3>
                <ul>
                  {newWays.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section flow" id="akis">
          <div className="container">
            <Reveal className="section-head">
              <p className="eyebrow">Akış</p>
              <h2 className="display display-lg">Üç adım. Bir kayıt.</h2>
              <p className="lede">Gereksizi çıkardık. Ortak yol önce görünür.</p>
            </Reveal>

            <ol className="rail">
              {steps.map((step, i) => (
                <Reveal key={step.n} delay={0.05 * i} className="rail__item">
                  <span className="rail__n">{step.n}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="section plans" id="planlar">
          <div className="container">
            <Reveal className="section-head">
              <p className="eyebrow">Planlar</p>
              <h2 className="display display-lg">Pilot ile başla</h2>
              <p className="lede">Küçük başla. Operasyon ve zincir ihtiyaç oldukça açılsın.</p>
            </Reveal>

            <div className="plan-grid" role="tablist" aria-label="Planlar">
              {plans.map((p, i) => {
                const active = plan === p.id
                return (
                  <Reveal key={p.id} delay={0.04 * i}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`plan ${active ? 'is-active' : ''} ${p.featured ? 'is-featured' : ''}`}
                      onClick={() => setPlan(p.id)}
                    >
                      <div className="plan__head">
                        <h3>{p.name}</h3>
                        <p>{p.detail}</p>
                        <strong>{p.price}</strong>
                      </div>
                      <ul>
                        {p.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section faq" id="sss">
          <div className="container faq__wrap">
            <Reveal>
              <p className="eyebrow">SSS</p>
              <h2 className="display display-lg">Kısa cevaplar</h2>
            </Reveal>
            <div className="faq__list">
              {faqs.map((item, index) => {
                const open = openFaq === index
                return (
                  <Reveal key={item.q} delay={0.04 * index}>
                    <button
                      type="button"
                      className={`faq__item ${open ? 'is-open' : ''}`}
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : index)}
                    >
                      <span className="faq__q">
                        {item.q}
                        <span className="faq__icon" aria-hidden="true">
                          {open ? '−' : '+'}
                        </span>
                      </span>
                      <span className="faq__a" hidden={!open}>
                        {item.a}
                      </span>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section cta" id="basla">
          <div className="container">
            <Reveal className="cta__panel">
              <h2 className="display display-lg">Otelinizde pilotu açın</h2>
              <p className="lede">Taleplerin nereye gittiğini birlikte netleştirelim.</p>
              <div className="cta__actions">
                <a className="btn btn--light" href="mailto:hello@tellboss.app?subject=TellBoss%20Pilot">
                  hello@tellboss.app
                </a>
                <a
                  className="btn btn--ghost-light"
                  href="https://wa.me/905551234567?text=Merhaba%2C%20TellBoss%20pilotu%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum"
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <a className="wordmark" href="#top">
            Tell<span>Boss</span>
          </a>
          <div className="footer__meta">
            <p>Otel talep yönlendirme</p>
            <a href="mailto:hello@tellboss.app">hello@tellboss.app</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
