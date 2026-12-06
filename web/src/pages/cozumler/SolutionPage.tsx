import { Link, useParams } from 'react-router-dom'
import { PageHero } from '../../components/PageHero'
import { FinalCta } from '../../components/FinalCta'
import { FaqList } from '../../components/FaqList'
import { Reveal } from '../../components/Reveal'
import { Seo } from '../../components/Seo'
import { solutions } from '../../data/site'

const content: Record<
  string,
  {
    stats: { label: string; value: string }[]
    why: string
    steps: { title: string; text: string }[]
    scopeDo: string[]
    scopeDont: string[]
    faqs: { q: string; a: string }[]
  }
> = {
  'misafir-portali': {
    stats: [
      { value: '1', label: 'giriş noktası' },
      { value: '3+', label: 'departman' },
      { value: '1', label: 'kayıt' },
    ],
    why: 'Misafir talebi dağınık kanallarda kaybolmasın. Portal tek kapı olsun.',
    steps: [
      { title: 'Talep yazılır', text: 'Misafir veya front desk ihtiyacı kaydeder.' },
      { title: 'Yönlenir', text: 'Doğru departmana düşer.' },
      { title: 'Yanıt döner', text: 'Cevap aynı kayda işlenir.' },
      { title: 'Kapanır', text: 'Durum RESOLVED olur; iz bırakır.' },
    ],
    scopeDo: ['Talep alma', 'Departman yönlendirme', 'Durum takibi', 'Cevap kaydı'],
    scopeDont: ['Oda rezervasyonu', 'Ödeme alma', 'PMS yerine geçme'],
    faqs: [
      { q: 'Misafir uygulama indirir mi?', a: 'Hayır. Amaç sürtünmesiz talep bırakmaktır.' },
      { q: 'Hangi talepler?', a: 'Teknik, temizlik, minibar, genel istek — departman setinize göre.' },
    ],
  },
  'front-office': {
    stats: [
      { value: '13', label: 'örnek talep tipi' },
      { value: '6', label: 'varsayılan departman' },
      { value: '0', label: 'kayıp not' },
    ],
    why: 'Telefon ve kâğıt notu yerine panel. Front desk talebi bırakır, ekip alır.',
    steps: [
      { title: 'Resepsiyon kaydı', text: 'Talebi saniyeler içinde açar.' },
      { title: 'Departman seçimi', text: 'Doğru ekibe bağlar.' },
      { title: 'Takip', text: 'Durumu misafire veya yöneticiye net söyler.' },
    ],
    scopeDo: ['Hızlı talep açma', 'Departmana atama', 'Durum görünürlüğü'],
    scopeDont: ['Santral yazılımı', 'Check-in otomasyonu'],
    faqs: [
      { q: 'Personel eğitimi uzun mu?', a: 'Pilot için temel akış kısa. Amaç ilk günden kayıt tutmak.' },
    ],
  },
  'departman-paneli': {
    stats: [
      { value: '15sn', label: 'hedeflenen yenileme' },
      { value: 'N', label: 'ekip kuyruğu' },
      { value: '1', label: 'kaynak gerçek' },
    ],
    why: 'Her ekip kendi işini görsün. Karışık grup sohbeti yerine panelli kuyruk.',
    steps: [
      { title: 'Kuyruk', text: 'Açık talepler listelenir.' },
      { title: 'Üstlen', text: 'IN_PROGRESS ile iş alınır.' },
      { title: 'Kapat', text: 'RESOLVED + not/cevap.' },
    ],
    scopeDo: ['Departman kuyruğu', 'Durum güncelleme', 'Gecikme görünürlüğü'],
    scopeDont: ['Vardiya planlama', 'Stok yönetimi'],
    faqs: [{ q: 'Bildirim?', a: 'Önce panel. Mail/WhatsApp yol haritasında.' }],
  },
  'geri-bildirim': {
    stats: [
      { value: '2', label: 'yol: iç / dış' },
      { value: '1', label: 'form' },
      { value: '∞', label: 'takip edilebilir kayıt' },
    ],
    why: 'Şikâyeti iç talebe, övgüyü öğrenmeye çevirin. Kaybolmasın.',
    steps: [
      { title: 'Topla', text: 'Geri bildirim alınır.' },
      { title: 'Ayır', text: 'Olumsuzsa iç talep açılabilir.' },
      { title: 'İzle', text: 'Sonuç kayda bağlanır.' },
    ],
    scopeDo: ['Geri bildirim kaydı', 'İç talebe dönüştürme'],
    scopeDont: ['Reklam kampanyası yönetimi'],
    faqs: [{ q: 'Google yorum?', a: 'İleride olumlu akışa eklenebilir; çekirdek önce iç operasyon.' }],
  },
  'operasyon-katmani': {
    stats: [
      { value: '0', label: 'PMS iddiası' },
      { value: '1', label: 'operasyon odağı' },
      { value: '∞', label: 'kanal potansiyeli' },
    ],
    why: 'TellBoss rezervasyon veya muhasebe değildir. Talep operasyonunu düzenler.',
    steps: [
      { title: 'Tanımla', text: 'Departman ve roller.' },
      { title: 'Akıt', text: 'Talepleri tek modele al.' },
      { title: 'Ölç', text: 'Nerede tıkanıyor gör.' },
    ],
    scopeDo: ['Talep operasyonu', 'Yönlendirme', 'İzlenebilirlik'],
    scopeDont: ['PMS', 'Kanal yönetimi', 'Muhasebe'],
    faqs: [{ q: 'Mevcut sistemlerle?', a: 'Önce bağımsız çalışır. Entegrasyonlar ihtiyaçla gelir.' }],
  },
}

export function SolutionPage() {
  const { slug = '' } = useParams()
  const meta = solutions.find((s) => s.slug === slug)
  const body = content[slug]

  if (!meta || !body) {
    return (
      <section className="section">
        <div className="container">
          <h1 className="display display-lg">Çözüm bulunamadı</h1>
          <Link to="/ozellikler">Özelliklere dön</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <Seo title={meta.title} />
      <PageHero
        eyebrow={meta.eyebrow}
        title={meta.hero}
        text={meta.summary}
        primaryTo="/kayit"
        secondaryTo="/demo"
        secondaryLabel="Demo"
      />

      <section className="section section--tight">
        <div className="container stats">
          {body.stats.map((s) => (
            <Reveal key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section surface">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">Neden önemli</p>
            <h2 className="display display-lg">{body.why}</h2>
          </Reveal>
          <div className="rail">
            {body.steps.map((step, i) => (
              <Reveal key={step.title} delay={0.04 * i} className="rail__item">
                <span className="rail__n">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container pair">
          <Reveal className="pair__pane pair__pane--signal">
            <h3>Ne yaparız</h3>
            <ul>
              {body.scopeDo.map((item) => (
                <li key={item}>
                  <strong>{item}</strong>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.06} className="pair__pane pair__pane--muted">
            <h3>Ne yapmayız</h3>
            <ul>
              {body.scopeDont.map((item) => (
                <li key={item}>
                  <strong>{item}</strong>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section surface">
        <div className="container faq__wrap">
          <Reveal>
            <p className="eyebrow">SSS</p>
            <h2 className="display display-lg">Bu çözüm hakkında</h2>
          </Reveal>
          <FaqList items={body.faqs} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow">Devamı</p>
          <div className="chip-row">
            {solutions
              .filter((s) => s.slug !== slug)
              .map((s) => (
                <Link key={s.slug} className="chip" to={`/cozumler/${s.slug}`}>
                  {s.title}
                </Link>
              ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
