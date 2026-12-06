import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { productCopy } from '../data/site'

const rows = [
  ['Talep nerede yaşar?', 'Sohbet / not / bellek', 'Tek kayıt'],
  ['Kim üstlendi?', 'Belirsiz', 'IN_PROGRESS ile görünür'],
  ['Vardiya değişimi', 'Sözlü aktarım', 'Geçmiş okunur'],
  ['Misafire durum', 'Tahmin / tekrar soru', 'Durum alanından okunur'],
  ['Geciken iş', 'Geç fark edilir', 'Açık listede durur'],
  ['Menü', 'PDF / basılı', 'Kart menü + QR'],
]

export function Karsilastirma() {
  return (
    <>
      <Seo title="Karşılaştırma" />
      <PageHero
        eyebrow="Karşılaştırma"
        title="Manuel takip mi, TellBoss mu?"
        text="Dağınık notlar yerine tek kayıt. Önce ücretsiz menü; operasyon Plus veya Premium’da açılır."
        primaryTo="/menu-araci"
        primaryLabel={productCopy.ctaMenu}
        secondaryTo="/demo"
        secondaryLabel="Demo"
      />

      <section className="section">
        <div className="container table-wrap">
          <Reveal>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Ölçüt</th>
                  <th>Manuel</th>
                  <th>TellBoss</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0]}>
                    <td>{row[0]}</td>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          <p className="center-note">
            Paket farkı için <Link to="/fiyatlandirma">fiyatlandırmaya</Link>; otel istek akışı için{' '}
            <Link to="/cozumler/oda-istekleri">oda isteklerine</Link> bakın.
          </p>
        </div>
      </section>

      <FinalCta title="Önce menüyü çevirin" text="Ölçütler uyuyorsa ücretsiz araçla başlayın; operasyonu birlikte açarız." />
    </>
  )
}
