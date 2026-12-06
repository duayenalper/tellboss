import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const principles = [
  {
    title: 'Amaç',
    text: 'Talebi doğru kişiye ulaştırmayan hiçbir özellik eklenmez. Her özellik bir operasyon boşluğunu kapatmalıdır.',
  },
  {
    title: 'Sadelik',
    text: 'Az ekran, net durum, görünür sonuç. Minimalizm değil; front desk’in saniyeler içinde kayıt açabildiği sadelik.',
  },
  {
    title: 'Craft',
    text: 'Tipografi, boşluk ve hareket bilinçli seçilir. Dikkatsiz arayüz, dikkatsiz operasyon gibi okunur.',
  },
]

const milestones = [
  {
    title: 'Sorun',
    text: 'Otellerde talep WhatsApp, telefon ve notlara dağılıyor. Cevap kayboluyor, takip güvensizleşiyor.',
  },
  {
    title: 'Yaklaşım',
    text: 'Önce tek kayıt ve yönlendirme. Sonra mail/WhatsApp köprüleri ve akıllı sınıflandırma.',
  },
  {
    title: 'Bugün',
    text: 'Pilot ile talep oluşturma, departman atama ve durum takibi. Marka sitesi ve çözüm anlatımları yayında.',
  },
]

export function Hakkimizda() {
  return (
    <>
      <Seo title="Hakkımızda" />
      <PageHero
        eyebrow="Hakkımızda"
        title="Görünmeyen otel iş yükünü sakinleştiriyoruz"
        text="TellBoss, otel ekiplerinin talep karmaşasını kayıtlı ve yönlendirilebilir hale getirmek için kuruluyor. Amaç gürültüyü azaltmak; paneli şişirmek değil."
      />

      <section className="section">
        <div className="container prose-wide">
          <Reveal>
            <h2 className="display display-lg">Görünmeyen iş yükü</h2>
            <p className="lede">
              Misafir talebi çoğu zaman telefonda, WhatsApp’ta veya not kâğıdında kalır. Doğru kişiye ulaşmazsa gecikir;
              cevap kaybolursa güven erir. Yönetici ise sorunu çoğu zaman misafir sorduktan sonra görür.
            </p>
            <p>
              TellBoss bu boşluğu kapatmayı hedefler: talep tek yerde doğar, ilgili ekibe gider, sonuç aynı kayda döner.
              PMS’nin yerini almayız. Rezervasyon ve muhasebe başka sistemlerin işidir; bizim işimiz operasyonun görünür
              kısmıdır.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Hikâye</p>
            <h2 className="display display-lg">Nasıl düşünüyoruz</h2>
          </Reveal>
          <div className="snap-grid">
            {milestones.map((m, i) => (
              <Reveal key={m.title} delay={0.05 * i}>
                <strong>{m.title}</strong>
                <p>{m.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">İlkeler</p>
            <h2 className="display display-lg">Nasıl karar veriyoruz</h2>
          </Reveal>
          <div className="snap-grid">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={0.05 * i}>
                <strong>{p.title}</strong>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCta title="Birlikte pilot deneyin" text="Kart gerekmez. Otelinizin departmanlarıyla ilk haftayı birlikte planlarız." />
    </>
  )
}
