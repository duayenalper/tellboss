import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal } from '../components/Reveal'
import { FaqList } from '../components/FaqList'
import { FinalCta } from '../components/FinalCta'
import { Seo } from '../components/Seo'
import { homeFaqs, plans } from '../data/site'
import { useState } from 'react'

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

export function Home() {
  const reduce = useReducedMotion()
  const [yearly, setYearly] = useState(false)
  const [plan, setPlan] = useState('pilot')

  return (
    <>
      <Seo title="Otel talep yönlendirme" />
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
            <h1 className="display display-xl">Talebi doğru kişiye ulaştır.</h1>
            <p className="lede">
              Oteller için sakin bir yönlendirme katmanı. Mesajı al, ilgili ekibe ver, cevabı tek kayıtta tut.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/kayit">
                Pilot başlat
              </Link>
              <Link className="btn btn--ghost" to="/demo">
                Demo’yu aç
              </Link>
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
            <h2 className="display display-lg">İşletmenizle birlikte büyüyen planlar</h2>
            <p className="lede">Pilot ile başlayın. Operasyon ve zincir ihtiyaç oldukça açılsın.</p>
          </Reveal>

          <div className="billing-toggle" role="group" aria-label="Faturalama">
            <button type="button" className={!yearly ? 'is-on' : ''} onClick={() => setYearly(false)}>
              Aylık
            </button>
            <button type="button" className={yearly ? 'is-on' : ''} onClick={() => setYearly(true)}>
              Yıllık
            </button>
          </div>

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
                      <strong>{yearly ? p.priceYearly : p.priceMonthly}</strong>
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
          <p className="center-note">
            Detaylı karşılaştırma için <Link to="/fiyatlandirma">fiyatlandırma sayfasına</Link> bakın.
          </p>
        </div>
      </section>

      <section className="section band">
        <div className="container band__inner">
          <div>
            <p className="eyebrow">Otel operasyonu</p>
            <h2 className="display display-lg">Konaklama işletmeniz mi var?</h2>
            <p className="lede">Front office, departman paneli ve misafir talebi için çözüm sayfalarına bakın.</p>
          </div>
          <Link className="btn btn--primary" to="/cozumler/front-office">
            Otel çözümleri
          </Link>
        </div>
      </section>

      <section className="section about-snap">
        <div className="container narrow">
          <Reveal className="section-head">
            <p className="eyebrow">Bir bakışta</p>
            <h2 className="display display-lg">Bugün neyi açıyoruz?</h2>
            <p className="lede">
              Pilot: talep oluşturma, departman atama, OPEN → IN_PROGRESS → RESOLVED. Mail / WhatsApp köprüleri ve
              akıllı yönlendirme Operasyon planında; rezervasyon sisteminin yerine geçmeyiz.
            </p>
          </Reveal>
          <div className="snap-grid">
            <Reveal>
              <strong>Kim için</strong>
              <p>Butik otel ve küçük zincirlerde front desk + departman ekipleri.</p>
            </Reveal>
            <Reveal delay={0.05}>
              <strong>Şimdi</strong>
              <p>Kayıt ve durum takibi. Kart gerekmez.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <strong>Sonra</strong>
              <p>Kanal köprüleri, otomasyon, çok otel yönetimi.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section faq" id="sss">
        <div className="container faq__wrap">
          <Reveal>
            <p className="eyebrow">SSS</p>
            <h2 className="display display-lg">Kısa cevaplar</h2>
          </Reveal>
          <FaqList items={homeFaqs} />
        </div>
      </section>

      <FinalCta />
    </>
  )
}
