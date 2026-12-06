import { Link, useParams } from 'react-router-dom'
import { FinalCta } from '../../components/FinalCta'
import { Reveal } from '../../components/Reveal'
import { Seo } from '../../components/Seo'
import { blogPosts } from '../../data/site'
import { blogBodies } from '../../data/content'

export function BlogPost() {
  const { slug } = useParams()
  const post = blogPosts.find((p) => p.slug === slug)
  const body = slug ? blogBodies[slug] : undefined

  if (!post || !body) {
    return (
      <section className="section">
        <div className="container">
          <h1>Yazı bulunamadı</h1>
          <Link to="/blog">Bloga dön</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <Seo title={post.title} />
      <section className="page-hero">
        <div className="container narrow">
          <Reveal>
            <p className="eyebrow">{post.topic}</p>
            <h1 className="display display-lg">{post.title}</h1>
            <p className="meta">{post.date}</p>
            <p className="lede">{post.excerpt}</p>
          </Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container prose">
          <Reveal>
            {body.map((block) => (
              <div key={block.headings[0]} className="prose-block">
                {block.headings.map((h) => (
                  <h2 key={h}>{h}</h2>
                ))}
                {block.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
              </div>
            ))}
            <p>
              <Link to="/blog">← Tüm yazılar</Link>
            </p>
          </Reveal>
        </div>
      </section>
      <FinalCta />
    </>
  )
}
