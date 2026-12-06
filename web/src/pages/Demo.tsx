import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const demos = [
  {
    title: 'Front desk akışı',
    text: 'Talep açılır, departmana bağlanır, durum güncellenir.',
    tag: 'Pilot',
    tickets: [
      { title: 'Oda 214 · Klima çalışmıyor', meta: 'Teknik Servis · OPEN' },
      { title: 'Oda 118 · Ek havlu', meta: 'Kat Hizmetleri · IN PROGRESS' },
      { title: 'Lobi · Mini bar eksik', meta: 'Front Desk · OPEN' },
    ],
  },
  {
    title: 'Departman paneli',
    text: 'Her ekip kendi kuyruğunu görür, işi üstlenir ve kapatır.',
    tag: 'Operasyon',
    tickets: [
      { title: 'Klima arızası · 214', meta: 'Sizin kuyruğunuz · Üstlen' },
      { title: 'TV kumandası · 307', meta: 'Sizin kuyruğunuz · OPEN' },
      { title: 'Balkon kapısı · 412', meta: 'Tamamlandı · RESOLVED' },
    ],
  },
  {
    title: 'Cevap döngüsü',
    text: 'Çalışanın yanıtı kayda düşer; front desk sonucu görür.',
    tag: 'Yol haritası',
    tickets: [
      { title: 'Teknik: “Parça değiştirildi”', meta: 'Cevap kayda işlendi' },
      { title: 'Durum → RESOLVED', meta: 'Misafir bilgilendirilebilir' },
      { title: 'Geçmiş görünür', meta: 'Kim ne zaman kapattı' },
    ],
  },
]

export function Demo() {
  return (
    <>
      <Seo title="Demo" />
      <PageHero
        eyebrow="Demo"
        title="TellBoss’u gerçek bir otel akışı gibi görün"
        text="Aşağıdaki kareler ürünün mantığını gösterir. Canlı panel hesabı için demo talebi bırakın; birlikte gezeriz."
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
                  <div className="demo-ticket-list">
                    {d.tickets.map((t) => (
                      <div key={t.title} className="demo-ticket">
                        <strong>{t.title}</strong>
                        <span>{t.meta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="center-note">
            Ürünü yerinde görmek için <Link to="/iletisim?konu=panel-demo">panel demo talebi</Link> bırakın. Pilot için{' '}
            <Link to="/kayit">ücretsiz hesap</Link> açabilirsiniz.
          </p>
        </div>
      </section>

      <section className="section surface">
        <div className="container prose-wide">
          <Reveal>
            <p className="eyebrow">Ne göreceksiniz</p>
            <h2 className="display display-lg">Panel demosunda birlikte baktıklarımız</h2>
            <ul className="check-list">
              <li>Talep oluşturma ve departman seçimi</li>
              <li>Durum geçişleri ve liste görünümü</li>
              <li>Ekip tarafında kuyruk okuma</li>
              <li>Pilot için ilk departman setinin kurulumu</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <FinalCta title="Demo sonrası pilotu açın" text="Kart gerekmez. Departmanlarınızı ekleyip ilk talepleri birlikte açarız." />
    </>
  )
}
