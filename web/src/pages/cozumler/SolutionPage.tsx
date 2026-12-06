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
    whyBody: string
    steps: { title: string; text: string }[]
    scopeDo: string[]
    scopeDont: string[]
    faqs: { q: string; a: string }[]
  }
> = {
  'qr-menu': {
    stats: [
      { value: 'QR', label: 'masa / oda token' },
      { value: '0', label: 'uygulama indirme' },
      { value: 'Standart', label: 'pakette açık' },
    ],
    why: 'Menüyü cebine koy, siparişi sonra aç',
    whyBody:
      'Standart paketin omurgası dijital menüdür. Sipariş kapalı kalabilir; misafir yalnızca menüyü görür. Token tahmin edilemez — URL’de düz masa numarası yok.',
    steps: [
      { title: 'QR bas', text: 'Her masa veya oda için sunucuda üretilmiş token.' },
      { title: 'Misafir tarar', text: 'Mobil web açılır; hesap yok.' },
      { title: 'Menü okunur', text: 'Kategori ve fiyatlar; markalama pakete göre.' },
      { title: 'Sipariş sonra', text: 'Premium’da aynı yüzeyden sipariş açılır.' },
    ],
    scopeDo: ['Dijital menü', 'Masa / oda QR', 'Menü-only mod'],
    scopeDont: ['Ödeme alma', 'Stok muhasebesi', 'Native guest app'],
    faqs: [
      { q: 'Sipariş zorunlu mu?', a: 'Hayır. Standart’ta sipariş kapalı kalabilir.' },
      { q: 'Uygulama indirilir mi?', a: 'Hayır. Misafir PWA / mobil web.' },
    ],
  },
  'masa-siparis': {
    stats: [
      { value: 'Kod', label: 'her siparişte' },
      { value: 'Kasa', label: 'tahsil eder' },
      { value: '0', label: 'kart gateway' },
    ],
    why: 'Hesapsız sipariş, kasada ödeme',
    whyBody:
      'Premium kafe akışı: misafir sipariş verir, publicOrderCode alır, mutfak tahtaya düşer. TellBoss kart almaz; etiket “kasada ödenecek”, personel “ödendi” işaretler.',
    steps: [
      { title: 'Sipariş yaz', text: 'Masa token’ı ile sepet; not ve varyasyon.' },
      { title: 'Kod / QR', text: 'Takip için publicOrderCode üretilir.' },
      { title: 'Tahta', text: 'Personel durumu ilerletir; ses uyarısı.' },
      { title: 'Tahsilat', text: 'İşletmenin kasası — platform ödeme almaz.' },
    ],
    scopeDo: ['Masadan sipariş', 'Durum takibi', 'Sold-out', 'Sipariş tahtası'],
    scopeDont: ['Stripe / iyzico', 'Cüzdan', 'Komisyon'],
    faqs: [
      { q: 'Ödeme TellBoss’ta mı?', a: 'Hayır. Asla gateway yok.' },
      { q: 'Garson çağır var mı?', a: 'Premium planda kısayol olarak planlandı.' },
    ],
  },
  'oda-istekleri': {
    stats: [
      { value: 'Oda', label: 'token ile otomatik' },
      { value: 'Katalog', label: 'aç/kapa tipler' },
      { value: 'Yok', label: 'oda servisi (Paket 1)' },
    ],
    why: 'Odadaki istek doğru ekibe',
    whyBody:
      'Otel Paket 1: housekeeping, teknik, amenity, resepsiyon kısayolları. Departman paneli OPEN → IN_PROGRESS → RESOLVED. Oda servisi ve sipariş QR bu pakette yok.',
    steps: [
      { title: 'Oda QR', text: 'Token oda numarasını taşır.' },
      { title: 'Katalog', text: 'Misafir tip seçer; spam koruması.' },
      { title: 'Departman', text: 'İstek ilgili kuyruğa düşer.' },
      { title: 'Durum', text: 'Misafir görünür döngüyü takip eder.' },
    ],
    scopeDo: ['Oda istekleri', 'Departman paneli', 'Anonim + opsiyonel iletişim'],
    scopeDont: ['Oda servisi menüsü', 'PMS', 'Ödeme gateway'],
    faqs: [
      { q: 'Oda servisi var mı?', a: 'Paket 1’de yok. Misafir Portalı’nda var.' },
      { q: 'Dil?', a: 'Misafir yüzeyi TR + EN minimum.' },
    ],
  },
  'misafir-portali': {
    stats: [
      { value: 'İstek', label: '+ oda servisi' },
      { value: 'Etiket', label: 'odaya yazdır / teslimatta' },
      { value: 'Menü', label: 'ortak motor' },
    ],
    why: 'Tek portal: istek ve oda servisi',
    whyBody:
      'Otel Paket 2: Oda İstekleri’nin tümü + foto menü, sold-out, mutfak tahtası. Tahsilat etiketi charge_to_room veya pay_on_delivery — platform tahsil etmez.',
    steps: [
      { title: 'Portal aç', text: 'Oda token ile markalı yüzey.' },
      { title: 'İstek veya menü', text: 'Katalog veya oda servisi siparişi.' },
      { title: 'Kod', text: 'Siparişte publicOrderCode + durum.' },
      { title: 'Etiket', text: 'Odaya yazdır veya teslimatta öde.' },
    ],
    scopeDo: ['Oda servisi', 'İstek kataloğu', 'Markalı portal', 'Günün fırsatı'],
    scopeDont: ['Kart ödemesi', 'PMS entegrasyonu', 'Sadakat CRM'],
    faqs: [
      { q: 'Lobi masası ile aynı menü?', a: 'Evet — ortak menü motoru paylaşılabilir.' },
      { q: 'Self-serve zorunlu mu?', a: 'Hayır; front desk de aynı modeli kullanabilir.' },
    ],
  },
  'departman-paneli': {
    stats: [
      { value: 'Kuyruk', label: 'departman bazlı' },
      { value: 'Durum', label: 'üç adım' },
      { value: 'Uyarı', label: 'yeni kayıt' },
    ],
    why: 'Ekip kendi işini görsün',
    whyBody:
      'İstek ve şikayetler ilgili departmana düşer. Personel üstlenir, ilerletir, kapatır. Büyük yazı, tek dokunuş — tablet / masaüstü panel.',
    steps: [
      { title: 'Liste', text: 'Açık istekler departmana göre.' },
      { title: 'Üstlen', text: 'İşlemde işaretle.' },
      { title: 'Not', text: 'Kısa sonuç notu.' },
      { title: 'Kapat', text: 'Çözüldü — geçmiş kalır.' },
    ],
    scopeDo: ['Departman kuyruğu', 'Durum geçişleri', 'Uyarı'],
    scopeDont: ['Vardiya planlama', 'Bordro', 'Stok'],
    faqs: [
      { q: 'Kim giriş yapar?', a: 'Sadece personel paneli. Misafir hesap açmaz.' },
      { q: 'Şimdilik başvuru?', a: 'Üyeliksiz form ile bize mail atın; kurulumu birlikte açarız.' },
    ],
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
        primaryLabel="Ücretsiz başvur"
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
            <p className="lede">{body.whyBody}</p>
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
