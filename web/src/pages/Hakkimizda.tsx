import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL, founder, productCopy } from '../data/site'

export function Hakkimizda() {
  return (
    <>
      <Seo title="Hakkımızda" />
      <PageHero
        eyebrow="Hakkımızda"
        title="Önce menü, sonra operasyon"
        text={`${productCopy.oneLiner} ${productCopy.noPayment}`}
        primaryTo="/menu-araci"
        primaryLabel={productCopy.ctaMenu}
        secondaryTo="/fiyatlandirma"
        secondaryLabel={productCopy.ctaPlans}
      />

      <section className="section">
        <div className="container prose-wide">
          <Reveal>
            <h2 className="display display-lg">Ekip</h2>
            <p className="lede">
              Şu an ekip tek kişi: <strong>{founder.name}</strong> — {founder.role}. {founder.note}
            </p>
            <p>
              İletişim: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Başvurular üyeliksiz form ile aynı
              adrese düşer.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
        <div className="container snap-grid">
          <Reveal>
            <strong>Ne yapıyoruz</strong>
            <p>
              Ücretsiz kart menü; Plus’ta kafe sipariş veya otel oda istekleri; Premium’da portal, oda servisi ve
              vitrin. Tek omurga, paketle açılır.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <strong>Ne yapmıyoruz</strong>
            <p>Kart gateway, PMS, stok muhasebesi, misafir zorunlu hesabı, self-serve yayın paneli (bu sürüm).</p>
          </Reveal>
          <Reveal delay={0.1}>
            <strong>Tüzel yapı</strong>
            <p>
              TellBoss markası şahıs işletmesi olarak yürütülüyor. Yasal metinler buna göre kurgulanmıştır —{' '}
              <Link to="/yasal/kvkk">KVKK</Link>.
            </p>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
