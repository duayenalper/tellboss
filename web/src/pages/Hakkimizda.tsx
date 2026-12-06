import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const principles = [
  {
    title: 'İşlev şartı',
    text: 'Özellik, bir operasyon boşluğunu kapatmıyorsa eklenmez. “Olsa iyi olur” listesi ürün değildir.',
  },
  {
    title: 'Hızlı kayıt',
    text: 'Front desk saniyeler içinde açabilmeli. Form şişirmek, yoğun saatte ürünü kullanılamaz kılar.',
  },
  {
    title: 'Craft',
    text: 'Tipografi, boşluk ve hareket bilinçli seçilir. Dikkatsiz arayüz, dikkatsiz operasyon gibi okunur.',
  },
]

const milestones = [
  {
    title: 'Neden buradayız',
    text: 'Otel ekiplerinin görünmeyen iş yükü: talep dağılır, cevap kaybolur, yönetici geç öğrenir. Bunu sakinleştirmek istiyoruz.',
  },
  {
    title: 'Nasıl ilerliyoruz',
    text: 'Önce kayıt ve durum. Kanallar ve otomasyon, rutin oturduktan sonra. Ters sıra gürültüyü büyütür.',
  },
  {
    title: 'Bugün neredeyiz',
    text: 'Pilot çekirdeği: talep, departman, durum. Marka sitesi ve çözüm anlatımları yayında; kanal köprüleri sırada.',
  },
]

export function Hakkimizda() {
  return (
    <>
      <Seo title="Hakkımızda" />
      <PageHero
        eyebrow="Hakkımızda"
        title="Görünmeyen otel iş yükünü sakinleştiriyoruz"
        text="TellBoss bir ekip ürünüdür. Amaç paneli şişirmek değil; front desk ve departmanların aynı gerçeğe bakmasını sağlamak."
      />

      <section className="section">
        <div className="container prose-wide">
          <Reveal>
            <h2 className="display display-lg">Neden TellBoss</h2>
            <p className="lede">
              Kuruluş motivasyonu, misafir memnuniyet sloganı değil; ekip içi takip güvenidir. Yönetici sorunu çoğu zaman
              misafir sorduktan sonra görür. Biz o gecikmeyi kabul etmiyoruz.
            </p>
            <p>
              Ürünü büyütürken rezervasyon veya muhasebe iddiası taşımıyoruz. İşimiz, talebin görünür ve yönlendirilebilir
              kalması. Detaylı konumlandırma için{' '}
              <Link to="/cozumler/operasyon-katmani">operasyon katmanı</Link> sayfasına bakın.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Hikâye</p>
            <h2 className="display display-lg">Nasıl ilerliyoruz</h2>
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
