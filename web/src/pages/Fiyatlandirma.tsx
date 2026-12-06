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
    a: 'Evet. Form ile başvurursunuz; üyelik açılmaz. Menü + QR + istek maili + menü dijitalleştirici.',
  },
  {
    q: 'Menümü nasıl hazırlarım?',
    a: 'Menü aracında PDF veya fotoğraf yükleyip tellboss-menu JSON indirin; başvuruya ekleyin. Ham PDF şart değil.',
  },
  {
    q: 'Premium ücreti nasıl?',
    a: 'Başvuru sonrası birlikte netleştirilir. Formdaki hizmet seçiminiz teklifi şekillendirir.',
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
        title="İki paket: Standart ve Premium"
        text="Ücretsiz Standart ile başlayın. Sipariş ve portal için Premium’a geçin. Üyelik yok — başvuru formu yeterli."
        primaryTo="/kayit"
        primaryLabel="Ücretsiz başvur"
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

      <FinalCta title="Ücretsiz Standart ile başlayın" text="Formu doldurun; menü ve hizmet seçiminiz mail olarak gelsin." />
    </>
  )
}
