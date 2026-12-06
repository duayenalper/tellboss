import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL, productCopy } from '../data/site'

const topics = [
  {
    id: 'standart',
    title: 'Ücretsiz Standart',
    text: 'Menü + menü-only QR + istek maili. Formu doldurun; üyelik yok.',
    to: '/kayit',
  },
  {
    id: 'plus',
    title: 'Plus başvuru',
    text: 'Kafe sipariş veya otel oda istekleri + departman kuyruğu.',
    to: '/giris?paket=plus',
  },
  {
    id: 'premium',
    title: 'Premium başvuru',
    text: 'Portal + oda servisi; kafede vitrin, sezon menüsü, masa etiketleri, tam marka.',
    to: '/giris?paket=premium',
  },
  {
    id: 'soru',
    title: 'Direkt mail',
    text: 'Kısa bir soru için doğrudan yazın.',
    mail: `${CONTACT_EMAIL}?subject=TellBoss%20iletisim`,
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
        title="Bize ulaşın"
        text={`${CONTACT_EMAIL} — başvurular üyeliksiz form ile. ${productCopy.ladder}`}
        primaryTo="/menu-araci"
        primaryLabel={productCopy.ctaMenu}
        secondaryTo="/fiyatlandirma"
        secondaryLabel={productCopy.ctaPlans}
      />

      <section className="section">
        <div className="container card-grid">
          {topics.map((t, i) => (
            <Reveal key={t.id} delay={0.04 * i}>
              {'to' in t && t.to ? (
                <Link className={`soft-card ${highlighted === t.id ? 'is-highlight' : ''}`} to={t.to}>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <span className="text-link">Formu aç →</span>
                </Link>
              ) : (
                <a
                  className={`soft-card ${highlighted === t.id ? 'is-highlight' : ''}`}
                  href={`mailto:${(t as { mail: string }).mail}`}
                >
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <span className="text-link">{CONTACT_EMAIL} →</span>
                </a>
              )}
            </Reveal>
          ))}
        </div>
        <p className="center-note">
          Yanıt genelde bir iş günü içinde. Acil kurulum için mail konusuna “acil” yazmanız yeterli.
        </p>
      </section>
    </>
  )
}
