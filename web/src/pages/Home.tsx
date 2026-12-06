import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal } from '../components/Reveal'
import { FaqList } from '../components/FaqList'
import { FinalCta } from '../components/FinalCta'
import { Seo } from '../components/Seo'
import { homeFaqs, plans, socialProofDemo } from '../data/site'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1800&q=80'

const springIn = { type: 'spring' as const, bounce: 0, duration: 0.45 }

const oldWays = [
  { title: 'Dağınık kanallar', text: 'WhatsApp, notlar ve menü PDF’leri arasında talep kayboluyor.' },
  { title: 'Hesap duvarı', text: 'Misafire uygulama veya üyelik dayatmak siparişi öldürür.' },
  { title: 'Görünmeyen durum', text: 'Sipariş veya istek nerede — kimse emin değil.' },
]

const newWays = [
  { title: 'Ücretsiz dijital menü', text: 'PDF → premium kart menü; herkes deneyebilir.' },
  { title: 'QR ile yayın', text: 'Menü-only QR ücretsiz; sipariş Premium’da açılır.' },
  { title: 'Siz tahsil edersiniz', text: 'TellBoss kart almaz; kasa / odaya yazdır.' },
]

const steps = [
  { n: '01', title: 'Çevir', text: 'PDF’yi ücretsiz dijital menüye dönüştürün.' },
  { n: '02', title: 'Yayınla', text: 'Premium görünümlü menü-only QR ile paylaşın.' },
  { n: '03', title: 'Sipariş aç', text: 'Hazır olunca masa veya kasa QR ile Premium’a geçin.' },
]

export function Home() {
  const reduce = useReducedMotion()

  return (
    <>
      <Seo title="Ücretsiz dijital menü · QR sipariş" />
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
            <h1 className="display display-xl">Menüyü dijitale çevir.</h1>
            <p className="lede">
              PDF’yi herkese ücretsiz, premium görünümlü menüye dönüştürün. Sipariş istediğinizde masa veya kasa QR
              ile Premium’a geçin — üyelik yok.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/menu-araci">
                Ücretsiz menü aracını aç
              </Link>
              <Link className="btn btn--ghost" to="/fiyatlandirma">
                Paketleri gör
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
                  <strong>Masa 4 · Latte</strong>
                  <p>Hazırlanıyor · kod 8F2K</p>
                </div>
              </div>
              <div className="signal-rail__item">
                <div>
                  <strong>Oda 214 · Havlu</strong>
                  <p>Kat hizmetleri</p>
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
            <p className="lede">Menü, sipariş ve istek aynı sakin yüzeyde. Ödeme sizin sürecinizde.</p>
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
            <h2 className="display display-lg">Üç adım. Hesap yok.</h2>
            <p className="lede">Misafir sürtünmesiz; personel tek dokunuş.</p>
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

      <section className="section surface" id="menu-araci">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Herkese ücretsiz</p>
            <h2 className="display display-lg">Menüyü dijitale çevirin</h2>
            <p className="lede">
              PDF yükleyin; kategori ve kartlara ayrılmış premium menüyü görün. İndirip bize mail atın — yayınlamayı
              biz tamamlarız.
            </p>
          </Reveal>
          <Reveal>
            <ol className="rail">
              <li className="rail__item">
                <span className="rail__n">01</span>
                <h3>Yükle</h3>
                <p>PDF veya menü fotoğrafı — OCR destekli.</p>
              </li>
              <li className="rail__item">
                <span className="rail__n">02</span>
                <h3>Düzelt</h3>
                <p>Ürün, kategori, fiyat tek tek düzenlenir.</p>
              </li>
              <li className="rail__item">
                <span className="rail__n">03</span>
                <h3>İlet</h3>
                <p>Menüyü indirip bize mail atın.</p>
              </li>
            </ol>
            <p className="center-note" style={{ marginTop: '1.25rem' }}>
              <Link className="btn btn--primary" to="/menu-araci">
                Menü aracını aç
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section plans" id="planlar">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Paketler</p>
            <h2 className="display display-lg">Ücretsiz menü · ücretli operasyon</h2>
            <p className="lede">
              Standart: menü-only QR. Premium kafe: sipariş. Premium otel: oda istekleri, sonra oda servisi.
            </p>
          </Reveal>

          <div className="plan-grid plan-grid--two">
            {plans.map((p, i) => (
              <Reveal key={p.id} delay={0.04 * i}>
                <article className={`plan-static ${p.featured ? 'is-featured' : ''}`}>
                  <div className="plan__head">
                    <h3>{p.name}</h3>
                    <p>{p.detail}</p>
                    <strong>{p.priceMonthly}</strong>
                  </div>
                  <ul>
                    {p.points.slice(0, 4).map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Link className="btn btn--primary" to={p.id === 'standart' ? '/kayit' : '/giris'}>
                    {p.cta}
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="center-note">
            Detay için <Link to="/fiyatlandirma">fiyatlandırma</Link>.
          </p>
        </div>
      </section>

      <section className="section surface" id="kanit">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Sosyal kanıt · demo</p>
            <h2 className="display display-lg">Müşterimiz olsaydı böyle görünürdü</h2>
            <p className="lede">
              Henüz canlı referans yok. Aşağıdakiler örnek yerleşim — gerçek isimler değil; ton ve format için.
            </p>
          </Reveal>
          <div className="card-grid">
            {socialProofDemo.map((item, i) => (
              <Reveal key={item.venue} delay={0.04 * i}>
                <blockquote className="soft-card proof-card">
                  <p className="eyebrow">Örnek</p>
                  <p>“{item.quote}”</p>
                  <footer>
                    <strong>{item.venue}</strong>
                    <span className="meta">{item.role}</span>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
          <p className="center-note">
            Ürün akışını görmek için <Link to="/demo">demo sayfasına</Link> bakın.
          </p>
        </div>
      </section>

      <section className="section band">
        <div className="container band__inner">
          <div>
            <p className="eyebrow">Kafe ve otel</p>
            <h2 className="display display-lg">Aynı kanca, farklı ücretli ürün</h2>
            <p className="lede">
              Ücretsiz: dijital menü + menü-only QR. Kafe Premium: masa/kasa sipariş. Otel Premium: oda
              istekleri, sonra oda servisi.
            </p>
          </div>
          <Link className="btn btn--light" to="/cozumler/oda-istekleri">
            Otel akışını gör
          </Link>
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
