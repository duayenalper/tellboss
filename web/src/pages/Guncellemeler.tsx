import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { changelog } from '../data/site'

export function Guncellemeler() {
  return (
    <>
      <Seo title="Güncellemeler" />
      <PageHero
        eyebrow="Güncellemeler"
        title="Ne değişti, ne geldi"
        text="Ürün ve marka sitesi geliştirmelerinin kısa kaydı. Büyük başlıklar burada; detaylar blog ve özellikler sayfalarında."
        primaryTo="/demo"
        primaryLabel="Demo"
      />
      <section className="section">
        <div className="container timeline">
          {changelog.map((entry, i) => (
            <Reveal key={entry.date} delay={0.04 * i} className="timeline__item">
              <p className="meta">{entry.date}</p>
              <h3>{entry.title}</h3>
              <ul>
                {entry.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
      <FinalCta title="Güncel ürünü deneyin" text="Pilot ücretsizdir. İlk talepleri birlikte açarız." />
    </>
  )
}
