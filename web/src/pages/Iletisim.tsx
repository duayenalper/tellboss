import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'

const topics = [
  { id: 'satis', title: 'Satış görüşmesi', text: 'Pilot ve paketler için konuşalım.', mail: 'hello@tellboss.app?subject=Satis' },
  { id: 'destek', title: 'Kurulum desteği', text: 'Mevcut pilot kurulumunda yardım.', mail: 'hello@tellboss.app?subject=Destek' },
  {
    id: 'panel-demo',
    title: 'Panel demo talebi',
    text: 'Ürünü ekranda birlikte gezelim.',
    mail: 'hello@tellboss.app?subject=Panel%20Demo',
  },
]

export function Iletisim() {
  const [params] = useSearchParams()
  const konu = params.get('konu')
  const highlighted = useMemo(() => topics.find((t) => t.id === konu)?.id ?? null, [konu])

  return (
    <>
      <PageHero
        eyebrow="İletişim"
        title="Nasıl yardımcı olabiliriz?"
        text="Satış, destek veya panel demosu. Konuyu seçin, mail ile devam edin."
      />

      <section className="section">
        <div className="container card-grid">
          {topics.map((t, i) => (
            <Reveal key={t.id} delay={0.04 * i}>
              <a
                className={`soft-card ${highlighted === t.id ? 'is-highlight' : ''}`}
                href={`mailto:${t.mail}`}
              >
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <span className="text-link">Mail gönder →</span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
