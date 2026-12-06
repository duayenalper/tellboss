import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { liveFeatures, roadmapFeatures, solutions } from '../data/site'

export function Ozellikler() {
  return (
    <>
      <Seo title="Özellikler" />
      <PageHero
        eyebrow="Özellikler"
        title="İhtiyacınız olan yönlendirme yetenekleri"
        text="Yayında olan çekirdek ile yol haritası net ayrılsın. Her özellik bir işe yarasın."
        primaryTo="/demo"
        primaryLabel="Demo’yu aç"
        secondaryTo="/fiyatlandirma"
        secondaryLabel="Planları gör"
      />

      <section className="section">
        <div className="container dual">
          <Reveal>
            <p className="eyebrow">Yayında</p>
            <h2 className="display display-lg">Bugün kullanılabilir</h2>
            <div className="feature-grid">
              {liveFeatures.map((f) => (
                <article key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow">Yol haritası</p>
            <h2 className="display display-lg">Sırada olanlar</h2>
            <div className="feature-grid">
              {roadmapFeatures.map((f) => (
                <article key={f.title} className="is-muted">
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Çözümler</p>
            <h2 className="display display-lg">İşletmenize nasıl uyduğunu görün</h2>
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

      <FinalCta title="Özellikleri otelinizde deneyin" />
    </>
  )
}
