import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { blogPosts } from '../data/site'

export function Blog() {
  return (
    <>
      <PageHero
        eyebrow="Blog"
        title="Operasyon notları"
        text="Talep yönetimi, front office ve kurulum üzerine kısa yazılar."
      />
      <section className="section">
        <div className="container card-grid">
          {blogPosts.map((post, i) => (
            <Reveal key={post.slug} delay={0.04 * i}>
              <Link className="soft-card" to={`/blog/${post.slug}`}>
                <p className="eyebrow">{post.topic}</p>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <span className="meta">{post.date}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  )
}
