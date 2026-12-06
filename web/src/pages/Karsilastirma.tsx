import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const rows = [
  ['Talep kaydı', 'Dağınık / yok', 'Tek kayıt'],
  ['Yönlendirme', 'Manuel, hataya açık', 'Departmana bağlı'],
  ['Durum görünürlüğü', 'Zayıf', 'OPEN → RESOLVED'],
  ['Cevap döngüsü', 'Kaybolabilir', 'Kayıda bağlı'],
  ['Vardiya geçişi', 'Sözlü aktarım', 'Geçmiş görünür'],
  ['Raporlanabilirlik', 'Zor', 'İzlenebilir'],
]

const points = [
  {
    title: 'Manuel takip',
    text: 'WhatsApp, telefon ve notlar hızlı görünür ama ortak gerçek sunmaz. “Kim bakıyor?” sorusu her vardiyada yeniden doğar.',
  },
  {
    title: 'TellBoss',
    text: 'Talep tek yerde açılır, ilgili ekibe gider, cevap aynı kayda döner. Amaç paneli şişirmek değil; görünürlüğü artırmak.',
  },
]

export function Karsilastirma() {
  return (
    <>
      <Seo title="Karşılaştırma" />
      <PageHero
        eyebrow="Karşılaştırma"
        title="Manuel takip mi, TellBoss mu?"
        text="Aynı işi iki yolla yapmanın farkı. Hangisi size uygun, tabloda net görünsün."
        primaryTo="/kayit"
        secondaryTo="/demo"
        secondaryLabel="Demo"
      />

      <section className="section">
        <div className="container snap-grid">
          {points.map((p, i) => (
            <Reveal key={p.title} delay={0.05 * i}>
              <strong>{p.title}</strong>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section surface">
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

      <FinalCta title="Manuel karmaşayı bırakın" text="Kart gerekmez. Pilot ile ilk talep akışını kurun." />
    </>
  )
}
