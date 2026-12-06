import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'

const principles = [
  {
    title: 'Amaç',
    text: 'Talebi doğru kişiye ulaştırmayan hiçbir özellik eklenmez.',
  },
  {
    title: 'Sadelik',
    text: 'Az ekran, net durum, görünür sonuç. Minimalizm değil; işe yarar sadelik.',
  },
  {
    title: 'Craft',
    text: 'Tipografi, boşluk ve hareket bilinçli. Her hiza savunulabilir olmalı.',
  },
]

export function Hakkimizda() {
  return (
    <>
      <PageHero
        eyebrow="Hakkımızda"
        title="Görünmeyen otel iş yükünü sakinleştiriyoruz"
        text="TellBoss, otel ekiplerinin talep karmaşasını kayıtlı ve yönlendirilebilir hale getirmek için kuruluyor."
      />

      <section className="section">
        <div className="container prose-wide">
          <Reveal>
            <h2 className="display display-lg">Görünmeyen iş yükü</h2>
            <p className="lede">
              Misafir talebi çoğu zaman telefonda, WhatsApp’ta veya not kâğıdında kalır. Doğru kişiye ulaşmazsa gecikir;
              cevap kaybolursa güven erir. TellBoss bu boşluğu kapatmayı hedefler.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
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

      <FinalCta title="Birlikte pilot deneyin" />
    </>
  )
}
