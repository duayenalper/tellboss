import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL, founder } from '../data/site'

export function Hakkimizda() {
  return (
    <>
      <Seo title="Hakkımızda" />
      <PageHero
        eyebrow="Hakkımızda"
        title="Küçük işletmeler için sakin operasyon"
        text="TellBoss; kafe ve butik otellerde hesapsız QR sipariş ile misafir isteğini bir araya getirmek için kuruluyor. Platform ödeme almaz."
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
            <p>Menü QR, sipariş kodu, istek/şikayet ve departman kuyruğu. Tek ürün, paketle aç-kapa.</p>
          </Reveal>
          <Reveal delay={0.05}>
            <strong>Ne yapmıyoruz</strong>
            <p>Kart gateway, PMS, stok muhasebesi, misafir zorunlu hesabı. Kapsam dışı kalır.</p>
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

      <FinalCta title="Birlikte başlayalım" text="Ücretsiz Standart başvurusu birkaç dakika sürer." />
    </>
  )
}
