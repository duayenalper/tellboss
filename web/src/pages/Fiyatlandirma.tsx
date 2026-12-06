import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { FaqList } from '../components/FaqList'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { featureMatrix, plans, productCopy } from '../data/site'

const pricingFaqs = [
  {
    q: 'Standart gerçekten ücretsiz mi?',
    a: 'Evet. Menü dijitalleştirici herkese açık; menü-only QR ve istek maili ücretsizdir.',
  },
  {
    q: 'Neden iki ücretli katman?',
    a: 'Plus operasyonu açar (kafe sipariş / otel oda istekleri). Premium üst yüzeydir: oda servisi portalı, günün fırsatı, tam marka.',
  },
  {
    q: 'Menümü nasıl hazırlarım?',
    a: 'Menü aracında PDF yükleyin, dijital menüyü önizleyin, indirip bize mail atın. Sisteme biz ekleriz.',
  },
  {
    q: 'Otelde hangi paketi seçmeliyim?',
    a: 'Yalnızca menü: Standart. Oda talepleri: Plus. Oda servisi de istiyorsanız: Premium.',
  },
  {
    q: 'Ödeme TellBoss üzerinden mi?',
    a: 'Misafir ödemesi yok. Sizin Plus/Premium abonelik bedeliniz ayrı konuşulur; kart gateway ürünün parçası değil.',
  },
  {
    q: 'Canlı menüyü kendim yayınlar mıyım?',
    a: 'Hayır — bu sürümde self-serve yayın paneli yok. Menü aracında önizler, dosyayı iletirsiniz; canlı QR’ı TellBoss kurar.',
  },
  {
    q: 'Kafe için Premium ne katar?',
    a: 'Plus sipariş + tahtaya ek olarak sold-out, günün fırsatı, garson/hesap, sezon menüsü, masa etiketleri, tam marka ve TR+EN.',
  },
]

export function Fiyatlandirma() {
  return (
    <>
      <Seo title="Fiyatlandırma" />
      <PageHero
        eyebrow="Fiyatlandırma"
        title="Ücretsiz menü · iki ücretli seviye"
        text={productCopy.ladder}
        primaryTo="/menu-araci"
        primaryLabel={productCopy.ctaMenu}
        secondaryTo="/giris?paket=plus"
        secondaryLabel={productCopy.ctaPlus}
      />

      <section className="section">
        <div className="container">
          <p className="plan-note">{productCopy.publishBound}</p>
          <div className="plan-grid plan-grid--three">
            {plans.map((p, i) => (
              <Reveal key={p.id} delay={0.04 * i}>
                <article className={`plan-static ${p.featured ? 'is-featured' : ''}`}>
                  <div className="plan__head">
                    <p className="plan__badge">{p.id === 'standart' ? 'Ücretsiz' : p.id === 'plus' ? 'Seviye 1' : 'Seviye 2'}</p>
                    <h3>{p.name}</h3>
                    <p>{p.detail}</p>
                    <strong>{p.priceMonthly}</strong>
                  </div>
                  <ul>
                    {p.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Link className="btn btn--primary" to={p.applyTo}>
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
                  <th>Plus</th>
                  <th>Premium</th>
                </tr>
              </thead>
              <tbody>
                {featureMatrix.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.standart ? 'Var' : '—'}</td>
                    <td>{row.plus ? 'Var' : '—'}</td>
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
        text="Ücretsiz Standart ile başlayın. Operasyon için Plus, portal / oda servisi için Premium."
      />
    </>
  )
}
