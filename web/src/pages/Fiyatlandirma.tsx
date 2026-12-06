import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { FaqList } from '../components/FaqList'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { featureMatrix, plans } from '../data/site'

const pricingFaqs = [
  {
    q: 'Standart gerçekten ücretsiz mi?',
    a: 'Evet. Menü dijitalleştirici herkese açık; premium görünümlü menü-only QR ve istek maili ücretsizdir.',
  },
  {
    q: 'Menümü nasıl hazırlarım?',
    a: 'Menü aracında PDF yükleyin, dijital menüyü önizleyin, indirip bize mail atın. Sisteme biz ekleriz.',
  },
  {
    q: 'Premium’da ne açılır?',
    a: 'Kafe: masa veya kasa QR sipariş + tahta. Otel: Paket 1 oda istekleri + departman kuyruğu; Paket 2 misafir portalı + oda servisi.',
  },
  {
    q: 'Otelde ücretsiz / ücretli ayrımı?',
    a: 'Ücretsiz: menü aracı + oda QR menü-only + istek maili. Ücretli: oda istek kataloğu; bir üstte oda servisi.',
  },
  {
    q: 'Ödeme TellBoss üzerinden mi?',
    a: 'Misafir ödemesi yok. Sizin Premium abonelik bedeliniz ayrı konuşulur; kart gateway ürünün parçası değil.',
  },
]

export function Fiyatlandirma() {
  return (
    <>
      <Seo title="Fiyatlandırma" />
      <PageHero
        eyebrow="Fiyatlandırma"
        title="Ücretsiz menü, ücretli operasyon"
        text="Kafe ve otelde kanca aynı: dijital menü. Kafe Premium’da masa/kasa sipariş; otelde oda istekleri (Paket 1) veya oda servisi portalı (Paket 2)."
        primaryTo="/menu-araci"
        primaryLabel="Ücretsiz menü aracı"
        secondaryTo="/giris"
        secondaryLabel="Premium başvur"
      />

      <section className="section">
        <div className="container">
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
                    {p.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Link
                    className="btn btn--primary"
                    to={p.id === 'standart' ? '/kayit' : '/giris'}
                  >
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
                  <th>Standart</th>
                  <th>Premium</th>
                </tr>
              </thead>
              <tbody>
                {featureMatrix.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.standart ? 'Var' : '—'}</td>
                    <td>{row.premium ? 'Var' : '—'}</td>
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

      <FinalCta
        title="Önce menüyü dijitale çevirin"
        text="Ücretsiz araçla başlayın. Kafe sipariş veya otel oda istekleri / oda servisi için Premium’a geçin."
      />
    </>
  )
}
