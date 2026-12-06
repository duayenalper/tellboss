import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const demos = [
  {
    title: 'Front desk akışı',
    text: 'Telefon sonrası kayıt: başlık, departman, durum.',
    tag: 'Pilot',
    tickets: [
      { title: 'Oda 214 · Klima çalışmıyor', meta: 'Teknik Servis · OPEN' },
      { title: 'Oda 118 · Ek havlu', meta: 'Kat Hizmetleri · IN PROGRESS' },
      { title: 'Lobi · Mini bar eksik', meta: 'Front Desk · OPEN' },
    ],
  },
  {
    title: 'Departman paneli',
    text: 'Ekip kendi kuyruğunu görür, üstlenir, kapatır.',
    tag: 'Operasyon',
    tickets: [
      { title: 'Klima arızası · 214', meta: 'Sizin kuyruğunuz · Üstlen' },
      { title: 'TV kumandası · 307', meta: 'Sizin kuyruğunuz · OPEN' },
      { title: 'Balkon kapısı · 412', meta: 'Tamamlandı · RESOLVED' },
    ],
  },
  {
    title: 'Cevap döngüsü',
    text: 'Sonuç kayda düşer; front desk misafire net söyler.',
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
        title="Ürünü ekranda görün"
        text="Bu kareler Plus otel operasyonunu simgeler: front desk kaydı, departman kuyruğu, kapanış notu. Menü kancası için menü aracına bakın."
        primaryTo="/menu-araci"
        primaryLabel="Ücretsiz menü aracı"
        secondaryTo="/giris?paket=plus"
        secondaryLabel="Plus başvur"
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
            Canlı gezi için <Link to="/iletisim?konu=soru">mail yazın</Link>. Menü için{' '}
            <Link to="/menu-araci">ücretsiz aracı</Link>, operasyon için{' '}
            <Link to="/giris?paket=plus">Plus başvuruyu</Link> açın.
          </p>
        </div>
      </section>

      <section className="section surface">
        <div className="container prose-wide">
          <Reveal>
            <p className="eyebrow">Panel demosunda</p>
            <h2 className="display display-lg">Birlikte baktığımız ekranlar</h2>
            <ul className="check-list">
              <li>Talep oluşturma ve departman seçimi</li>
              <li>Durum geçişleri (OPEN → IN_PROGRESS → RESOLVED)</li>
              <li>Departman kuyruğu ve üstlenme</li>
              <li>Pilot için ilk departman setinin kurulumu</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <FinalCta title="Demo sonrası başvurun" text="Üyelik yok. Standart ücretsiz; Premium için hizmetlerinizi formda işaretleyin." />
    </>
  )
}
