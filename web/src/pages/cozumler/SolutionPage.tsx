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
      { value: 'Ücretsiz', label: 'kafe & otel kancası' },
    ],
    why: 'Önce menüyü yayınla, operasyonu sonra aç',
    whyBody:
      'Herkese ücretsiz kanca: PDF’yi kart menüye çevirin; kafe masa veya otel oda QR ile menü-only yayınlayın. Sipariş ve oda talebi bu katmanda kapalıdır.',
    steps: [
      { title: 'Menüyü çevir', text: 'PDF → kategori / kart dijital menü (ücretsiz araç).' },
      { title: 'QR bas', text: 'Masa veya oda için token’lı QR.' },
      { title: 'Misafir tarar', text: 'Mobil web; hesap yok; yalnızca menü.' },
      { title: 'Sonra yükselt', text: 'Plus’ta sipariş/istek; Premium’da portal + oda servisi.' },
    ],
    scopeDo: ['Dijital menü', 'Masa / oda QR', 'Menü-only mod', 'İstek → mail'],
    scopeDont: ['Masadan sipariş', 'Oda istek kuyruğu', 'Oda servisi', 'Ödeme gateway'],
    faqs: [
      { q: 'Otelde ücretsiz ne var?', a: 'Menü dijitalleştirici + oda QR menü-only + istek maili.' },
      { q: 'Sipariş / oda talebi?', a: 'Plus’ta sipariş veya oda istekleri; Premium’da oda servisi portalı.' },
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
      'Plus kafe akışı: misafir sipariş verir, publicOrderCode alır, mutfak tahtaya düşer. TellBoss kart almaz; etiket “kasada ödenecek”, personel “ödendi” işaretler.',
    steps: [
      { title: 'Sipariş yaz', text: 'Masa token’ı ile sepet; not ve varyasyon.' },
      { title: 'Kod / QR', text: 'Takip için publicOrderCode üretilir.' },
      { title: 'Tahta', text: 'Personel durumu ilerletir; ses uyarısı.' },
      { title: 'Tahsilat', text: 'İşletmenin kasası — platform ödeme almaz.' },
    ],
    scopeDo: ['Masadan sipariş', 'Durum takibi', 'Sipariş tahtası'],
    scopeDont: ['Sold-out / günün fırsatı (Premium)', 'Stripe / iyzico', 'Cüzdan'],
    faqs: [
      { q: 'Ödeme TellBoss’ta mı?', a: 'Hayır. Asla gateway yok.' },
      { q: 'Garson çağır / sold-out?', a: 'Premium planda. Plus sipariş + tahta ile başlar.' },
    ],
  },
  'oda-istekleri': {
    stats: [
      { value: 'Plus', label: 'ücretli seviye 1' },
      { value: 'Katalog', label: 'aç/kapa tipler' },
      { value: 'Yok', label: 'oda servisi' },
    ],
    why: 'Ücretsiz menüden sonra otelin Plus ürünü',
    whyBody:
      'Ücretsiz katmanda yalnızca oda QR menü-only vardır. Plus ücretlidir: housekeeping, teknik, amenity, resepsiyon → departman kuyruğu (OPEN → IN_PROGRESS → RESOLVED). Oda servisi Premium’dadır.',
    steps: [
      { title: 'Menü ile başla', text: 'Ücretsiz oda QR menü-only (Standart).' },
      { title: 'Katalog aç', text: 'Plus: istek tiplerini seç.' },
      { title: 'Departman', text: 'İstek ilgili kuyruğa düşer.' },
      { title: 'Durum', text: 'Misafir görünür döngüyü takip eder.' },
    ],
    scopeDo: ['Oda istek kataloğu', 'Departman paneli', 'Anonim + opsiyonel iletişim'],
    scopeDont: ['Oda servisi menüsü', 'PMS', 'Ödeme gateway', 'Ücretsiz kuyruk'],
    faqs: [
      { q: 'Ücretsiz otel ürünü nedir?', a: 'Menü dijitalleştirici + oda QR menü-only + istek maili.' },
      { q: 'Oda servisi var mı?', a: 'Plus’ta yok. Misafir Portalı (Premium) ile gelir.' },
    ],
  },
  'misafir-portali': {
    stats: [
      { value: 'Premium', label: 'ücretli seviye 2' },
      { value: 'İstek', label: '+ oda servisi' },
      { value: 'Etiket', label: 'odaya / teslimatta' },
    ],
    why: 'Tek portal: istek ve oda servisi',
    whyBody:
      'Otelin üst ücretli ürünü (Premium): Plus’taki tümü + foto menü, sold-out, mutfak tahtası. Tahsilat etiketi charge_to_room veya pay_on_delivery — platform tahsil etmez.',
    steps: [
      { title: 'Portal aç', text: 'Oda token ile markalı yüzey.' },
      { title: 'İstek veya menü', text: 'Katalog veya oda servisi siparişi.' },
      { title: 'Kod', text: 'Siparişte publicOrderCode + durum.' },
      { title: 'Etiket', text: 'Odaya yazdır veya teslimatta öde.' },
    ],
    scopeDo: ['Oda servisi', 'İstek kataloğu', 'Markalı portal', 'Günün fırsatı'],
    scopeDont: ['Kart ödemesi', 'PMS entegrasyonu', 'Sadakat CRM'],
    faqs: [
      { q: 'Ücretsiz menü ile ilişki?', a: 'Aynı menü motoru; Standart’ta sipariş kapalı, Premium’da oda servisi açılır.' },
      { q: 'Self-serve zorunlu mu?', a: 'Hayır; front desk de aynı modeli kullanabilir.' },
    ],
  },
  'departman-paneli': {
    stats: [
      { value: 'Plus', label: 'otel operasyonu' },
      { value: 'Kuyruk', label: 'departman bazlı' },
      { value: 'Durum', label: 'üç adım' },
    ],
    why: 'Ekip kendi işini görsün',
    whyBody:
      'Oda istekleri (Plus+) ile birlikte gelir. İstekler ilgili departmana düşer; personel üstlenir, ilerletir, kapatır. Ücretsiz Standart’ta yalnızca mail isteği vardır.',
    steps: [
      { title: 'Liste', text: 'Açık istekler departmana göre.' },
      { title: 'Üstlen', text: 'İşlemde işaretle.' },
      { title: 'Not', text: 'Kısa sonuç notu.' },
      { title: 'Kapat', text: 'Çözüldü — geçmiş kalır.' },
    ],
    scopeDo: ['Departman kuyruğu', 'Durum geçişleri', 'Uyarı'],
    scopeDont: ['Vardiya planlama', 'Bordro', 'Stok', 'Ücretsiz panel'],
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
        primaryTo={
          slug === 'qr-menu'
            ? '/menu-araci'
            : slug === 'misafir-portali'
              ? '/giris?paket=premium'
              : '/giris?paket=plus'
        }
        primaryLabel={
          slug === 'qr-menu' ? 'Ücretsiz menü aracı' : slug === 'misafir-portali' ? 'Premium başvur' : 'Plus başvur'
        }
        secondaryTo="/fiyatlandirma"
        secondaryLabel="Paketler"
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
