import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { FaqList } from '../components/FaqList'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { featureMatrix, plans } from '../data/site'

const pricingFaqs = [
  {
    q: 'Pilot gerçekten ücretsiz mi?',
    a: 'Evet. Kart gerekmez. Amaç ilk talep akışını kurmak ve değeri görmektir.',
  },
  {
    q: 'Operasyon ne zaman açılır?',
    a: 'Kanal ve otomasyon hazır olduğunda. Şimdilik “yakında” olarak listelenir.',
  },
  {
    q: 'Zincir fiyatı neden özel?',
    a: 'Otel sayısı, ekip yapısı ve rapor ihtiyacı değişir. Teklif konuşularak netleşir.',
  },
]

export function Fiyatlandirma() {
  const [yearly, setYearly] = useState(false)

  return (
    <>
      <Seo title="Fiyatlandırma" />
      <PageHero
        eyebrow="Fiyatlandırma"
        title="İşletmenize göre büyüyen paketler"
        text="Önce pilot. Sonra kanal otomasyonu. Zincirde merkezi yönetim."
        primaryTo="/kayit"
        secondaryTo="/iletisim"
        secondaryLabel="Satış görüşmesi"
      />

      <section className="section">
        <div className="container">
          <div className="billing-toggle" role="group" aria-label="Faturalama">
            <button type="button" className={!yearly ? 'is-on' : ''} onClick={() => setYearly(false)}>
              Aylık
            </button>
            <button type="button" className={yearly ? 'is-on' : ''} onClick={() => setYearly(true)}>
              Yıllık
            </button>
          </div>

          <div className="plan-grid">
            {plans.map((p, i) => (
              <Reveal key={p.id} delay={0.04 * i}>
                <article className={`plan-static ${p.featured ? 'is-featured' : ''}`}>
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
                  <Link className="btn btn--primary" to={p.id === 'pilot' ? '/kayit' : '/iletisim'}>
                    {p.cta}
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Karşılaştırma</p>
            <h2 className="display display-lg">Özellik tablosu</h2>
          </Reveal>
          <div className="table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Özellik</th>
                  <th>Pilot</th>
                  <th>Operasyon</th>
                  <th>Zincir</th>
                </tr>
              </thead>
              <tbody>
                {featureMatrix.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.pilot ? 'Var' : '—'}</td>
                    <td>{row.ops ? 'Var' : '—'}</td>
                    <td>{row.chain ? 'Var' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container faq__wrap">
          <Reveal>
            <p className="eyebrow">SSS</p>
            <h2 className="display display-lg">Fiyat soruları</h2>
          </Reveal>
          <FaqList items={pricingFaqs} />
        </div>
      </section>

      <FinalCta />
    </>
  )
}
