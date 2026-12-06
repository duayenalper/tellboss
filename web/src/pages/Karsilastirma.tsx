import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const rows = [
  ['Talep nerede yaşar?', 'Sohbet / not / bellek', 'Tek kayıt'],
  ['Kim üstlendi?', 'Belirsiz', 'IN_PROGRESS ile görünür'],
  ['Vardiya değişimi', 'Sözlü aktarım', 'Geçmiş okunur'],
  ['Misafire durum', 'Tahmin / tekrar soru', 'Durum alanından okunur'],
  ['Geciken iş', 'Geç fark edilir', 'Açık listede durur'],
  ['Sonraki adım (kanal)', 'Yeni grup açmak', 'Rutin oturunca köprü'],
]

export function Karsilastirma() {
  return (
    <>
      <Seo title="Karşılaştırma" />
      <PageHero
        eyebrow="Karşılaştırma"
        title="Manuel takip mi, TellBoss mu?"
        text="Ana sayfadaki vaadi tekrarlamıyoruz. Aşağıda yalnızca operasyon ölçütleri var — hangi kırılmanın sizin için pahalı olduğuna bakın."
        primaryTo="/kayit"
        primaryLabel="Ücretsiz başvur"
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
            Ürün sınırları için <Link to="/cozumler/operasyon-katmani">operasyon katmanı</Link>; kurulum için{' '}
            <Link to="/blog/pilot-kurulumunda-ilk-hafta">pilot ilk hafta</Link> yazısına bakın.
          </p>
        </div>
      </section>

      <FinalCta title="Ölçütler size uyuyorsa pilotu açın" text="Kart gerekmez. İlk talep akışını birlikte kurarız." />
    </>
  )
}
