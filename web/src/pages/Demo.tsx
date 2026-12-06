import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'

const demos = [
  {
    title: 'Front desk akışı',
    text: 'Talep açılır, departmana bağlanır, durum güncellenir.',
    tag: 'Pilot',
  },
  {
    title: 'Departman paneli',
    text: 'Teknik ve kat hizmetleri kendi kuyruğunu görür.',
    tag: 'Operasyon',
  },
  {
    title: 'Cevap döngüsü',
    text: 'Çalışan yanıtı kayda düşer; takip kapanır.',
    tag: 'Yakında',
  },
]

export function Demo() {
  return (
    <>
      <PageHero
        eyebrow="Demo"
        title="TellBoss’u gerçek bir otel akışı gibi görün"
        text="Canlı ürün hesabı yerine şimdilik senaryo kareleri. Panel erişimi için yazın."
        primaryTo="/iletisim?konu=panel-demo"
        primaryLabel="Panel erişimi iste"
        secondaryTo="/kayit"
        secondaryLabel="Pilot başlat"
      />

      <section className="section">
        <div className="container">
          <div className="demo-grid">
            {demos.map((d, i) => (
              <Reveal key={d.title} delay={0.05 * i} className="demo-frame">
                <div className="demo-frame__screen">
                  <span className="demo-frame__tag">{d.tag}</span>
                  <strong>{d.title}</strong>
                  <p>{d.text}</p>
                  <div className="demo-fake-list">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="center-note">
            Ürünü yerinde görmek için <Link to="/iletisim?konu=panel-demo">panel demo talebi</Link> bırakın.
          </p>
        </div>
      </section>

      <FinalCta title="Demo sonrası pilotu açın" />
    </>
  )
}
