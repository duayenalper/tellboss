import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { plannedFeatures, solutions } from '../data/site'

export function Ozellikler() {
  return (
    <>
      <Seo title="Özellikler" />
      <PageHero
        eyebrow="Özellikler"
        title="Planladığımız TellBoss yetenekleri"
        text="Ücretsiz dijital menüden başlayın; Plus’ta sipariş veya oda istekleri, Premium’da portal + oda servisi. Tek omurga, ödeme gateway yok."
        primaryTo="/menu-araci"
        primaryLabel="Menü aracını aç"
        secondaryTo="/fiyatlandirma"
        secondaryLabel="Paketleri gör"
      />

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Ürün haritası</p>
            <h2 className="display display-lg">Ne inşa ediyoruz</h2>
          </Reveal>
          <div className="feature-grid feature-grid--wide">
            {plannedFeatures.map((f) => (
              <Reveal key={f.title}>
                <article>
                  <p className="eyebrow">{f.tag}</p>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Çözümler</p>
            <h2 className="display display-lg">Kafe ve otel yüzeyleri</h2>
          </Reveal>
          <div className="card-grid">
            {solutions.map((s, i) => (
              <Reveal key={s.slug} delay={0.04 * i}>
                <Link className="soft-card" to={`/cozumler/${s.slug}`}>
                  <p className="eyebrow">{s.eyebrow}</p>
                  <h3>{s.title}</h3>
                  <p>{s.summary}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        title="İhtiyacınızı formda işaretleyin"
        text="Üyelik yok. Standart, Plus veya Premium başvurusu mail ile gelir."
      />
    </>
  )
}
