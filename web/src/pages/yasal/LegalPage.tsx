import { Link, useParams } from 'react-router-dom'
import { Reveal } from '../../components/Reveal'
import { legalPages } from '../../data/site'

export function LegalPage() {
  const { slug } = useParams()
  const page = legalPages.find((p) => p.slug === slug)

  if (!page) {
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
      <div className="container prose">
        <Reveal>
          <p className="eyebrow">Yasal</p>
          <h1 className="display display-lg">{page.title}</h1>
          <p className="lede">
            Bu metin yer tutucudur. Canlıya çıkmadan önce hukuk metninizle güncellenmelidir. TellBoss kişisel verileri
            yalnızca hizmet sunumu için, şeffaf ve gerektiği kadar işlemeyi hedefler.
          </p>
          <h2>Kapsam</h2>
          <p>
            Bu belge, TellBoss pazarlama sitesi ve ileride bağlanacak ürün hesapları için genel bilgilendirme amacıyla
            yayınlanır.
          </p>
          <h2>İletişim</h2>
          <p>
            Sorularınız için <a href="mailto:hello@tellboss.app">hello@tellboss.app</a>
          </p>
          <p>
            <Link to="/">← Ana sayfa</Link>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
