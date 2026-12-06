import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './App.css'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'

const heroPoints = [
  'Tek otelden zincir yapılara uygun',
  'Talebi doğru departmana yönlendirir',
  'Cevabı aynı kayıtta toplar',
]

const oldWays = [
  {
    title: 'Talepler kayboluyor',
    text: 'WhatsApp grupları ve dağınık notlar arasında takip kopuyor.',
  },
  {
    title: 'Yanlış kişiye gidiyor',
    text: 'Teknik iş kat’a, temizlik front desk’e düşüyor; süre uzuyor.',
  },
  {
    title: 'Cevap görünmüyor',
    text: 'Misafir veya yönetici talebin durumunu net bilemiyor.',
  },
  {
    title: 'Kayıt güvenilmez',
    text: 'İşlem geçmişi kişisel sohbetlerde kalıyor.',
  },
]

const newWays = [
  {
    title: 'Tek giriş noktası',
    text: 'Talepler arayüzden veya kanaldan gelir; hepsi aynı yerde.',
  },
  {
    title: 'Akıllı yönlendirme',
    text: 'İçerik okunur, doğru departmana veya çalışana iletilir.',
  },
  {
    title: 'Cevap döngüsü',
    text: 'Çalışanın dönüşü sisteme işlenir; takip kapanır.',
  },
  {
    title: 'İzlenebilir operasyon',
    text: 'Her adım kayıt altında; otel sahibi süreci görür.',
  },
]

const steps = [
  {
    n: '1',
    title: 'Talep yazılır',
    text: 'Misafir veya front desk mesajı sisteme bırakır.',
    icon: '✎',
  },
  {
    n: '2',
    title: 'Doğru kişiye gider',
    text: 'İçerik analiz edilir; ilgili ekibe düşer.',
    icon: '↗',
  },
  {
    n: '3',
    title: 'Cevap geri döner',
    text: 'Yanıt aynı kayda bağlanır ve durum güncellenir.',
    icon: '↺',
  },
  {
    n: '4',
    title: 'Takip kapanır',
    text: 'Operasyon izlenebilir kalır; raporlama kolaylaşır.',
    icon: '✓',
  },
]

const plans = [
  {
    id: 'pilot',
    name: 'Pilot',
    price: 'Ücretsiz',
    detail: 'Tek otel · temel talep akışı',
    points: ['Talep oluşturma', 'Departman yönlendirme', 'Durum takibi', 'Kurulum desteği'],
    featured: true,
    cta: 'Pilot başvur',
  },
  {
    id: 'ops',
    name: 'Operasyon',
    price: 'Yakında',
    detail: 'Tek otel · kanal + otomasyon',
    points: ['Pilot’daki her şey', 'Mail / WhatsApp köprüsü', 'Otomatik yönlendirme', 'Cevap yakalama'],
    cta: 'Bilgi al',
  },
  {
    id: 'chain',
    name: 'Zincir',
    price: 'Özel',
    detail: 'Çok otelli yapılar',
    points: ['Merkezi yönetim', 'Otel bazlı ekipler', 'Raporlama', 'Öncelikli destek'],
    cta: 'Teklif iste',
  },
]

const faqs = [
  {
    q: 'TellBoss ne işe yarar?',
    a: 'Oteller için talep ve iletişim yönlendirmesine odaklanır. Çekirdek ürün: talebi al, doğru kişiye ilet, cevabı kaydet.',
  },
  {
    q: 'Kimler kullanır?',
    a: 'Otel sahipleri, front desk ve departman ekipleri. Talebi açan ile çözen taraf aynı sistemde buluşur.',
  },
  {
    q: 'WhatsApp ve mail var mı?',
    a: 'Yol haritasında var. Önce sağlam talep kaydı ve yönlendirme, ardından kanal entegrasyonları.',
  },
  {
    q: 'Kurulum ne kadar sürer?',
    a: 'Pilot için otel bilgisi, departmanlar ve kullanıcılarla hızlı başlanır. İlk günden takip edilebilir bir akış hedeflenir.',
  },
]

function FadeIn({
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
      initial={reduce ? false : { opacity: 0, y: 24, filter: 'blur(6px)' }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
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
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="page">
      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <div className="container nav__inner">
          <a className="nav__brand" href="#top" aria-label="TellBoss ana sayfa">
            <span className="nav__mark">TellBoss</span>
            <span className="nav__tag">Hotel request routing</span>
          </a>
          <nav className="nav__links" aria-label="Ana menü">
            <a href="#karsilastir">Neden</a>
            <a href="#akis">Akış</a>
            <a href="#planlar">Planlar</a>
            <a href="#sss">SSS</a>
            <a href="#iletisim">İletişim</a>
          </nav>
          <div className="nav__right">
            <a className="nav__login" href="#iletisim">
              Giriş
            </a>
            <a className="btn btn--nav" href="#iletisim">
              Ücretsiz dene
            </a>
            <button
              type="button"
              className="nav__menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <div className="nav__mobile" id="mobile-menu">
            <div className="container nav__mobile-inner">
              <a href="#karsilastir" onClick={() => setMenuOpen(false)}>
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
              <a href="#iletisim" onClick={() => setMenuOpen(false)}>
                Pilot başvur
              </a>
            </div>
          </div>
        ) : null}
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero__grid">
            <div className="hero__copy">
              <motion.span
                className="hero__badge"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <i /> Otel talep otomasyonu
              </motion.span>
              <motion.h1
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
              >
                Otelinizin talep akışı bugün hazır, geleceği{' '}
                <em>TellBoss’ta.</em>
              </motion.h1>
              <motion.p
                className="hero__lead"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16 }}
              >
                Misafir mesajını alın, doğru çalışana yönlendirin, cevabı tek kayıtta toplayın.
              </motion.p>
              <motion.ul
                className="hero__points"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22 }}
              >
                {heroPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </motion.ul>
              <motion.div
                className="hero__actions"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28 }}
              >
                <a className="btn btn--dark" href="#iletisim">
                  Ücretsiz dene <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn--light" href="#akis">
                  Akışı gör
                </a>
              </motion.div>
              <motion.p
                className="hero__note"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.36 }}
              >
                Pilot planıyla başlayın. Kart gerekmez.
              </motion.p>
            </div>

            <motion.div
              className="hero__visual"
              initial={reduce ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
            >
              <div className="phone" aria-hidden="true">
                <div className="phone__notch" />
                <div className="phone__screen">
                  <div className="phone__hero-img">
                    <img src={HERO_IMAGE} alt="" />
                  </div>
                  <div className="phone__panel">
                    <p className="phone__label">Açık talepler</p>
                    <div className="ticket">
                      <strong>Klima çalışmıyor</strong>
                      <span>Teknik Servis · OPEN</span>
                    </div>
                    <div className="ticket ticket--active">
                      <strong>Oda 214 temizlik</strong>
                      <span>Kat Hizmetleri · IN PROGRESS</span>
                    </div>
                    <div className="ticket">
                      <strong>Mini bar eksik</strong>
                      <span>Front Desk · OPEN</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="hero__strip">
            <div className="container hero__strip-inner">
              <p>İsterseniz panelden takip edin, isterseniz ileride mail ve WhatsApp köprüsünü açın.</p>
              <a className="btn btn--strip" href="#planlar">
                Planları gör
              </a>
            </div>
          </div>
        </section>

        <section className="section compare" id="karsilastir">
          <div className="container">
            <FadeIn className="section-head">
              <p className="section-kicker">Karşılaştırma</p>
              <h2 className="section-title">Eski yöntem mi, TellBoss mu?</h2>
              <p className="section-lead">
                Dağınık sohbetler yerine izlenebilir bir talep operasyonu.
              </p>
            </FadeIn>

            <div className="compare__grid">
              <FadeIn delay={0.05} className="compare-card compare-card--old">
                <div className="compare-card__badge compare-card__badge--old">Eski yöntem</div>
                <span className="compare-card__mark compare-card__mark--old" aria-hidden="true">
                  ✕
                </span>
                <ul>
                  {oldWays.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </FadeIn>
              <FadeIn delay={0.12} className="compare-card compare-card--new">
                <div className="compare-card__badge compare-card__badge--new">TellBoss ile</div>
                <span className="compare-card__mark" aria-hidden="true">
                  ✓
                </span>
                <ul>
                  {newWays.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </FadeIn>
            </div>
          </div>
        </section>

        <section className="section flow" id="akis">
          <div className="container">
            <FadeIn className="section-head">
              <p className="section-kicker">Nasıl çalışır</p>
              <h2 className="section-title">Dört adımda talep akışı</h2>
              <p className="section-lead">
                Önce kayıt ve yönlendirme. Sonra kanallar aynı döngüye eklenir.
              </p>
            </FadeIn>

            <ol className="steps">
              {steps.map((step, i) => (
                <FadeIn key={step.n} delay={0.05 * i} className="step">
                  <span className="step__icon">
                    <span className="step__glyph" aria-hidden="true">
                      {step.icon}
                    </span>
                    <span className="step__n">{step.n}</span>
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </FadeIn>
              ))}
            </ol>
          </div>
        </section>

        <section className="section plans" id="planlar">
          <div className="container">
            <FadeIn className="section-head">
              <p className="section-kicker">Planlar</p>
              <h2 className="section-title">İşletmenizle birlikte büyüyen planlar</h2>
              <p className="section-lead">
                Tek otelden zincire. Şimdilik pilot ile başlayın; operasyon ve zincir yakında.
              </p>
            </FadeIn>

            <div className="plan-grid" role="tablist" aria-label="Plan seçimi">
              {plans.map((p, i) => {
                const active = plan === p.id
                return (
                  <FadeIn key={p.id} delay={0.05 * i}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`plan ${active ? 'plan--active' : ''} ${p.featured ? 'plan--featured' : ''}`}
                      onClick={() => setPlan(p.id)}
                    >
                      <div className="plan__top">
                        <h3>{p.name}</h3>
                        <p className="plan__detail">{p.detail}</p>
                        <p className="plan__price">{p.price}</p>
                      </div>
                      <ul>
                        {p.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                      <span className="plan__cta">{p.cta}</span>
                    </button>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section faq" id="sss">
          <div className="container">
            <FadeIn className="section-head">
              <p className="section-kicker">SSS</p>
              <h2 className="section-title">Sıkça sorulan sorular</h2>
              <p className="section-lead">Aklınıza takılanlar için kısa cevaplar.</p>
            </FadeIn>

            <div className="faq__list">
              {faqs.map((item, index) => {
                const open = openFaq === index
                return (
                  <FadeIn key={item.q} delay={0.04 * index}>
                    <button
                      type="button"
                      className={`faq__item ${open ? 'faq__item--open' : ''}`}
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : index)}
                    >
                      <span className="faq__q">
                        {item.q}
                        <span className="faq__toggle" aria-hidden="true">
                          {open ? '−' : '+'}
                        </span>
                      </span>
                      <span className="faq__a" hidden={!open}>
                        {item.a}
                      </span>
                    </button>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section cta" id="iletisim">
          <div className="container">
            <FadeIn className="cta__panel">
              <h2 className="section-title">Taleplerinizi bugün düzene alın.</h2>
              <p className="section-lead">
                Pilot ile başlayın; yönlendirme ve cevap döngüsünü birlikte kurarız.
              </p>
              <div className="cta__actions">
                <a className="btn btn--gold" href="mailto:hello@tellboss.app?subject=TellBoss%20Pilot">
                  Pilot için yazın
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
            </FadeIn>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div>
            <span className="footer__brand">TellBoss</span>
            <p>Otel talep yönlendirme otomasyonu</p>
          </div>
          <div className="footer__links">
            <a href="#planlar">Planlar</a>
            <a href="#sss">SSS</a>
            <a href="mailto:hello@tellboss.app">hello@tellboss.app</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
