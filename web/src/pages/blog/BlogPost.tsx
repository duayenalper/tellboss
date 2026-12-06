import { Link, useParams } from 'react-router-dom'
import { FinalCta } from '../../components/FinalCta'
import { Reveal } from '../../components/Reveal'
import { blogPosts } from '../../data/site'

export function BlogPost() {
  const { slug } = useParams()
  const post = blogPosts.find((p) => p.slug === slug)

  if (!post) {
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
            <p>
              Bu yazı TellBoss bakış açısını özetler: talep tek kayıtta yaşamalı, doğru ekibe gitmeli ve cevap geri
              dönmelidir. Dağınık kanallar hız yanılsaması yaratır; görünür operasyon güven üretir.
            </p>
            <p>
              Pilot kurulumda önce departmanları ve örnek talepleri netleştirin. Sonra kanal otomasyonunu ekleyin.
              Sıra böyle tutulursa karmaşa azalır.
            </p>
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
