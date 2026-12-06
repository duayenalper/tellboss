import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './App.css'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=80'

const oldWays = [
  {
    title: 'Talepler kayboluyor',
    text: 'WhatsApp grupları, resepsiyon notları ve dağınık mailler arasında takip kopuyor.',
  },
  {
    title: 'Yanlış kişiye gidiyor',
    text: 'Teknik iş kat hizmetlerine, temizlik işi front desk’e düşüyor; süre uzuyor.',
  },
  {
    title: 'Cevap görünmüyor',
    text: 'Misafir veya yönetici, talebin ne durumda olduğunu net bilemiyor.',
  },
  {
    title: 'Kayıt güvenilmez',
    text: 'İşlem geçmişi kişisel sohbetlerde kalıyor; raporlama ve denetim zorlaşıyor.',
  },
]

const newWays = [
  {
    title: 'Tek giriş noktası',
    text: 'Talepler arayüzden veya kanaldan gelir; hepsi aynı kayıtta toplanır.',
  },
  {
    title: 'Akıllı yönlendirme',
    text: 'İçerik okunur, doğru departmana veya çalışana iletilir.',
  },
  {
    title: 'Cevap döngüsü',
    text: 'Çalışanın dönüşü sisteme işlenir; talep sahibi güncel durumu görür.',
  },
  {
    title: 'İzlenebilir operasyon',
    text: 'Her adım kayıt altında kalır; otel sahibi süreci net görür.',
  },
]

const steps = [
  {
    n: '01',
    title: 'Talep yazılır',
    text: 'Misafir veya front desk, arayüzden mesajını bırakır.',
  },
  {
    n: '02',
    title: 'Doğru kişiye gider',
    text: 'İçerik analiz edilir; teknik, kat veya ilgili ekibe düşer.',
  },
  {
    n: '03',
    title: 'Cevap geri döner',
    text: 'Çalışanın yanıtı aynı kayda bağlanır ve takip kapanır.',
  },
]

const plans = [
  {
    id: 'pilot',
    name: 'Pilot',
    price: 'Ücretsiz deneme',
    detail: 'Tek otel · temel talep akışı',
    points: ['Talep oluşturma', 'Departman yönlendirme', 'Durum takibi', 'Kurulum desteği'],
  },
  {
    id: 'ops',
    name: 'Operasyon',
    price: 'Yakında',
    detail: 'Tek otel · kanal + otomasyon',
    points: ['Pilot’daki her şey', 'Mail / WhatsApp köprüsü', 'Otomatik yönlendirme', 'Cevap yakalama'],
    featured: true,
  },
  {
    id: 'chain',
    name: 'Zincir',
    price: 'Özel teklif',
    detail: 'Çok otelli yapılar',
    points: ['Merkezi yönetim', 'Otel bazlı ekipler', 'Raporlama', 'Öncelikli destek'],
  },
]

const faqs = [
  {
    q: 'TellBoss ne işe yarar?',
    a: 'Oteller için talep ve iletişim yönlendirmesine odaklanır. Menü / sipariş gibi ekler ileride değerlendirilebilir; çekirdek ürün talep otomasyonudur.',
  },
  {
    q: 'Kimler kullanır?',
    a: 'Otel sahipleri, front desk ve departman ekipleri. Talebi açan taraf ile çözen taraf aynı sistemde buluşur.',
  },
  {
    q: 'WhatsApp ve mail var mı?',
    a: 'Ürün yol haritasında var. Önce sağlam talep kaydı ve yönlendirme, ardından kanal entegrasyonları.',
  },
  {
    q: 'Kurulum ne kadar sürer?',
    a: 'Pilot için otel bilgisi, departmanlar ve kullanıcılarla hızlı başlanır. Amacımız ilk günden takip edilebilir bir talep akışı kurmak.',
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
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [plan, setPlan] = useState('ops')
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="page">
      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <div className="container nav__inner">
          <a className="nav__brand" href="#top" aria-label="TellBoss ana sayfa">
            TellBoss
          </a>
          <nav className="nav__links" aria-label="Ana menü">
            <a href="#karsilastir">Neden</a>
            <a href="#akis">Akış</a>
            <a href="#planlar">Planlar</a>
            <a href="#sss">SSS</a>
          </nav>
          <div className="nav__right">
            <a className="btn btn--ghost nav__cta" href="#iletisim">
              Pilot başvur
            </a>
            <button
              type="button"
              className="nav__menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? 'Kapat' : 'Menü'}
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
          <div className="hero__media" aria-hidden="true">
            <motion.img
              src={HERO_IMAGE}
              alt=""
              initial={reduce ? false : { scale: 1.08 }}
              animate={reduce ? undefined : { scale: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
            <div className="hero__veil" />
          </div>

          <div className="container hero__content">
            <motion.p
              className="hero__brand"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
            >
              TellBoss
            </motion.p>
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14 }}
            >
              Otel taleplerini doğru kişiye, doğru anda ulaştırın.
            </motion.h1>
            <motion.p
              className="hero__lead"
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24 }}
            >
              Misafir mesajını alın, departmana yönlendirin, cevabı tek kayıtta toplayın.
            </motion.p>
            <motion.div
              className="hero__actions"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34 }}
            >
              <a className="btn btn--primary" href="#iletisim">
                Pilot için yazın
              </a>
              <a className="btn btn--soft" href="#akis">
                Nasıl çalışır
              </a>
            </motion.div>
          </div>
        </section>

        <section className="section compare" id="karsilastir">
          <div className="container">
            <FadeIn>
              <p className="section-kicker">Eski yöntem / TellBoss</p>
              <h2 className="section-title">Dağınık sohbetler yerine izlenebilir operasyon</h2>
              <p className="section-lead">
                Sorunu net koy, çözümü net göster. TellBoss menü değil; otel içi talep akışını düzenler.
              </p>
            </FadeIn>

            <div className="compare__grid">
              <FadeIn delay={0.05} className="compare__col">
                <h3>Eski yöntem</h3>
                <ul>
                  {oldWays.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </FadeIn>
              <FadeIn delay={0.12} className="compare__col compare__col--new">
                <h3>TellBoss ile</h3>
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
            <FadeIn>
              <p className="section-kicker">Üç adım</p>
              <h2 className="section-title">Talep gelir, yönlenir, kapanır</h2>
              <p className="section-lead">
                Önce sağlam kayıt ve yönlendirme. Sonra mail ve WhatsApp köprüleri aynı döngüye eklenir.
              </p>
            </FadeIn>

            <ol className="steps">
              {steps.map((step, i) => (
                <FadeIn key={step.n} delay={0.06 * i} className="step">
                  <span className="step__n">{step.n}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </FadeIn>
              ))}
            </ol>
          </div>
        </section>

        <section className="section plans" id="planlar">
          <div className="container">
            <FadeIn>
              <p className="section-kicker">Planlar</p>
              <h2 className="section-title">İşletmenizle birlikte büyüyen başlangıç</h2>
              <p className="section-lead">
                Şimdilik pilot odaklıyız. İhtiyacınıza göre ileride operasyon ve zincir paketleri açılacak.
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
                        <p className="plan__price">{p.price}</p>
                        <p className="plan__detail">{p.detail}</p>
                      </div>
                      <ul>
                        {p.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </button>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section faq" id="sss">
          <div className="container faq__layout">
            <FadeIn>
              <p className="section-kicker">SSS</p>
              <h2 className="section-title">Sık sorulanlar</h2>
              <p className="section-lead">Kısa cevaplar. Detay için pilot başvuruda konuşuruz.</p>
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
                        <span aria-hidden="true">{open ? '−' : '+'}</span>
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
              <p className="section-kicker">Başlayın</p>
              <h2 className="section-title">Otelinizde pilot deneyin</h2>
              <p className="section-lead">
                Taleplerin nereye gittiğini ve nasıl kapandığını birlikte netleştirelim.
              </p>
              <div className="cta__actions">
                <a className="btn btn--primary" href="mailto:hello@tellboss.app?subject=TellBoss%20Pilot">
                  hello@tellboss.app
                </a>
                <a
                  className="btn btn--soft"
                  href="https://wa.me/905551234567?text=Merhaba%2C%20TellBoss%20pilotu%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum"
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp ile yazın
                </a>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span className="footer__brand">TellBoss</span>
          <span>Otel talep yönlendirme otomasyonu</span>
        </div>
      </footer>
    </div>
  )
}
