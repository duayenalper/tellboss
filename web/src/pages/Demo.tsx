import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'

type DemoLane = {
  tier: string
  title: string
  text: string
  items: { title: string; meta: string }[]
  ctaTo: string
  ctaLabel: string
}

const lanes: DemoLane[] = [
  {
    tier: 'Standart · ücretsiz',
    title: 'Kart menü önizleme',
    text: 'PDF → kategori / alt kategori / ürün kartları. Sipariş kapalı; yalnızca gezer.',
    items: [
      { title: 'Kahveler · Sütlü', meta: 'Latte 110 ₺ · kart' },
      { title: 'Tatlılar · Klasik', meta: 'Cheesecake 160 ₺ · kart' },
      { title: 'Menü-only QR', meta: 'Masa / oda · hesap yok' },
    ],
    ctaTo: '/menu-araci',
    ctaLabel: 'Menü aracını aç',
  },
  {
    tier: 'Plus · kafe',
    title: 'Masadan / kasadan sipariş',
    text: 'Misafir tarar, kod alır; mutfak tahtada ilerler. Tahsilat kasada.',
    items: [
      { title: 'Masa 4 · Latte', meta: 'Hazırlanıyor · kod 8F2K' },
      { title: 'Kasa QR · 2× Sufle', meta: 'Alındı · tahtaya düştü' },
      { title: 'Ödeme etiketi', meta: 'Kasada ödenecek' },
    ],
    ctaTo: '/giris?paket=plus',
    ctaLabel: 'Plus başvur',
  },
  {
    tier: 'Plus · otel',
    title: 'Oda istekleri + departman',
    text: 'Oda QR → katalog → kuyruk. OPEN → IN_PROGRESS → RESOLVED.',
    items: [
      { title: 'Oda 214 · Klima', meta: 'Teknik · OPEN' },
      { title: 'Oda 118 · Ek havlu', meta: 'Kat · IN PROGRESS' },
      { title: 'Üstlen / kapat', meta: 'Departman paneli' },
    ],
    ctaTo: '/cozumler/oda-istekleri',
    ctaLabel: 'Otel Plus akışı',
  },
  {
    tier: 'Premium · seviye 2',
    title: 'Portal + oda servisi / vitrin',
    text: 'Otelde istek + oda servisi tek yüzey. Kafede sold-out, günün fırsatı, garson, tam marka.',
    items: [
      { title: 'Oda servisi · Sufle', meta: 'Kod + odaya yazdır' },
      { title: 'Günün fırsatı', meta: 'Vitrin · zaman penceresi' },
      { title: 'Sold-out · Latte', meta: 'Misafirde gri · tahtada kilit' },
    ],
    ctaTo: '/giris?paket=premium',
    ctaLabel: 'Premium başvur',
  },
]

export function Demo() {
  return (
    <>
      <Seo title="Demo" />
      <PageHero
        eyebrow="Demo"
        title="Üç katmanı ekranda görün"
        text="Standart menü, Plus operasyon (kafe sipariş / otel istek), Premium portal ve vitrin. Canlı yayın bu sürümde TellBoss kurar — self-serve panel yok."
        primaryTo="/menu-araci"
        primaryLabel="Ücretsiz menü aracı"
        secondaryTo="/fiyatlandirma"
        secondaryLabel="Paketler"
      />

      <section className="section">
        <div className="container">
          <div className="demo-grid demo-grid--lanes">
            {lanes.map((d, i) => (
              <Reveal key={d.title} delay={0.04 * i} className="demo-frame">
                <div className="demo-frame__screen">
                  <span className="demo-frame__tag">{d.tier}</span>
                  <strong>{d.title}</strong>
                  <p>{d.text}</p>
                  <div className="demo-ticket-list">
                    {d.items.map((t) => (
                      <div key={t.title} className="demo-ticket">
                        <strong>{t.title}</strong>
                        <span>{t.meta}</span>
                      </div>
                    ))}
                  </div>
                  <Link className="btn btn--ghost demo-frame__cta" to={d.ctaTo}>
                    {d.ctaLabel}
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="center-note">
            Canlı gezi için <Link to="/iletisim?konu=soru">mail yazın</Link>. Yayın kurulumu başvuru sonrası birlikte
            yapılır.
          </p>
        </div>
      </section>

      <section className="section surface">
        <div className="container prose-wide">
          <Reveal>
            <p className="eyebrow">Sınırlar</p>
            <h2 className="display display-lg">Ne görürsünüz, ne sonra gelir</h2>
            <ul className="check-list">
              <li>Menü aracı: PDF → kart menü önizleme + dosya indirme (şimdi)</li>
              <li>Demo kareleri: katmanların misafir / personel yüzeyi (simülasyon)</li>
              <li>Canlı QR yayın ve personel paneli: başvuru sonrası TellBoss kurar</li>
              <li>Self-serve yayın paneli bu sürümde yok — vaat sınırlı ve net</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <FinalCta
        title="Önce menüyü çevirin"
        text="Ücretsiz araçla başlayın. Plus veya Premium için formda katmanı seçin; yayını birlikte açarız."
      />
    </>
  )
}
