import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'

const rows = [
  ['Talep kaydı', 'Dağınık / yok', 'Tek kayıt'],
  ['Yönlendirme', 'Manuel, hataya açık', 'Departmana bağlı'],
  ['Durum görünürlüğü', 'Zayıf', 'OPEN → RESOLVED'],
  ['Cevap döngüsü', 'Kaybolabilir', 'Kayıda bağlı'],
  ['Raporlanabilirlik', 'Zor', 'İzlenebilir'],
]

export function Karsilastirma() {
  return (
    <>
      <PageHero
        eyebrow="Karşılaştırma"
        title="Manuel takip mi, TellBoss mu?"
        text="Aynı işi iki yolla yapmanın farkı. Hangisi size uygun, net görünsün."
        primaryTo="/kayit"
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
        </div>
      </section>
      <FinalCta title="Manuel karmaşayı bırakın" />
    </>
  )
}
