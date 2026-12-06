import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

const topics = [
  {
    id: 'satis',
    title: 'Satış görüşmesi',
    text: 'Pilot paketleri, otel yapınız ve sonraki Operasyon planı için konuşalım. Kısa bir keşif yeter.',
    mail: 'hello@tellboss.app?subject=Satis',
  },
  {
    id: 'destek',
    title: 'Kurulum desteği',
    text: 'Departmanlar, roller veya ilk talep setinde takıldığınız noktayı birlikte çözelim.',
    mail: 'hello@tellboss.app?subject=Destek',
  },
  {
    id: 'panel-demo',
    title: 'Panel demo talebi',
    text: 'Ürünü ekranda birlikte gezelim: talep açma, yönlendirme ve durum takibi.',
    mail: 'hello@tellboss.app?subject=Panel%20Demo',
  },
]

export function Iletisim() {
  const [params] = useSearchParams()
  const konu = params.get('konu')
  const highlighted = useMemo(() => topics.find((t) => t.id === konu)?.id ?? null, [konu])

  return (
    <>
      <Seo title="İletişim" />
      <PageHero
        eyebrow="İletişim"
        title="Nasıl yardımcı olabiliriz?"
        text="Satış, kurulum desteği veya panel demosu. Konuyu seçin; mail ile devam ederiz. hello@tellboss.app adresine doğrudan da yazabilirsiniz."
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
        <p className="center-note">
          Yanıt süremiz genelde bir iş günü içindedir. Acil kurulum için mail konusuna “acil” yazmanız yeterli.
        </p>
      </section>
    </>
  )
}
