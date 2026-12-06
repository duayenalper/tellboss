import { Link, useParams } from 'react-router-dom'
import { Reveal } from '../../components/Reveal'
import { Seo } from '../../components/Seo'
import { legalPages } from '../../data/site'
import { legalBodies } from '../../data/content'

export function LegalPage() {
  const { slug } = useParams()
  const page = legalPages.find((p) => p.slug === slug)
  const body = slug ? legalBodies[slug] : undefined

  if (!page || !body) {
    return (
      <section className="section">
        <div className="container">
          <h1>Sayfa bulunamadı</h1>
          <Link to="/">Ana sayfa</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <Seo title={page.title} />
      <div className="container prose">
        <Reveal>
          <p className="eyebrow">Yasal</p>
          <h1 className="display display-lg">{page.title}</h1>
          <p className="lede">{body.intro}</p>
          {body.sections.map((section) => (
            <div key={section.title} className="prose-block">
              <h2>{section.title}</h2>
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          ))}
          <p className="meta">Son güncelleme: 6 Mart 2026 · Metin bilgilendirme amaçlıdır.</p>
          <p>
            <Link to="/">← Ana sayfa</Link>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
