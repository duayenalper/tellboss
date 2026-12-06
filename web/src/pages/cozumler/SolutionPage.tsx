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
  'misafir-portali': {
    stats: [
      { value: 'Düşük', label: 'sürtünme hedefi' },
      { value: '0', label: 'uygulama indirme' },
      { value: 'Front desk', label: 'pilotta kayıt açabilir' },
    ],
    why: 'Misafir isteğini “başka bir sohbete” çevirmeyin',
    whyBody:
      'Bu çözüm giriş yüzeyi hakkındadır: misafirin ihtiyacı kısa ve net yazılsın. Pilotta kayıt çoğu zaman front desk tarafından açılır; self-serve yüzey yol haritasında olgunlaşır. Asıl mesele, odadaki isteğin kayıtsız kalmamasıdır.',
    steps: [
      { title: 'Kısa bırakım', text: 'Oda / konu / istek — uzun form yok. Amaç sürtünmesiz başlangıç.' },
      { title: 'Front desk köprüsü', text: 'Misafir yazamasa bile resepsiyon aynı modeli kullanır; kanal ayrışmaz.' },
      { title: 'Departmana düşüş', text: 'Kayıt ilgili ekibin listesine bağlanır; grup sohbetine dağılmaz.' },
      { title: 'Sonuç okunur', text: 'Front desk misafire durum söyleyebilecek zemine sahip olur.' },
    ],
    scopeDo: ['Talep giriş yüzeyi', 'Front desk adına kayıt', 'Departmana bağlama'],
    scopeDont: ['Rezervasyon motoru', 'Ödeme alma', 'Misafir sadakat programı'],
    faqs: [
      {
        q: 'Misafir uygulama indirir mi?',
        a: 'Hayır. Hedef sürtünmesiz bırakımdır. Pilotta front desk de aynı kaydı açabilir.',
      },
      {
        q: 'Self-serve ne zaman?',
        a: 'Önce ekip içi kayıt disiplini oturur. Misafir yüzeyi, bu disiplin kanıtlandıktan sonra genişler.',
      },
      {
        q: 'Hangi istekler uygun?',
        a: 'Teknik, temizlik, minibar, genel oda istekleri. Rezervasyon ve ödeme bu yüzeyin dışı.',
      },
    ],
  },
  'front-office': {
    stats: [
      { value: 'Az alan', label: 'hızlı kayıt' },
      { value: 'Vardiya', label: 'bilgi kaybını keser' },
      { value: 'Panel', label: 'not kâğıdı yerine' },
    ],
    why: 'Resepsiyon hızını koruyun, bilgiyi sabitleyin',
    whyBody:
      'Yoğun saatte uzun form işe yaramaz. Front office çözümü, telefonu kapattıktan sonra talebi saniyeler içinde sabitlemeye odaklanır: az alan, net departman, vardiya değişince kaybolmayan durum.',
    steps: [
      { title: 'Telefon sonrası kayıt', text: 'Başlık + kısa açıklama yeter. Detay sonra eklenebilir.' },
      { title: 'Departmanı seç', text: 'İş ilgili ekibe bağlanır; “birine söyle” yerine panel.' },
      { title: 'Misafire durum söyle', text: 'OPEN / IN_PROGRESS / RESOLVED ile net cevap verilebilir.' },
      { title: 'Vardiyaya bırak', text: 'Sonraki ekip aynı kaydı okur; sözlü aktarım zorunlu olmaz.' },
    ],
    scopeDo: ['Hızlı talep açma', 'Departman seçimi', 'Durum okuma', 'Vardiya sürekliliği'],
    scopeDont: ['Santral yazılımı', 'Check-in / check-out otomasyonu', 'Muhasebe'],
    faqs: [
      {
        q: 'Personel eğitimi uzun mu?',
        a: 'Temel akış kısa: aç, bağla, durumu oku. Form şişirmek yok.',
      },
      {
        q: 'Yoğun saatlerde yavaşlatır mı?',
        a: 'Alanlar bilerek az tutulur. Not yazmaktan hızlı bir kayıt hedefidir.',
      },
    ],
  },
  'departman-paneli': {
    stats: [
      { value: 'Kuyruk', label: 'departman bazlı' },
      { value: 'Üstlen', label: 'çift işi azaltır' },
      { value: 'Kapat', label: 'sonuçla birlikte' },
    ],
    why: 'Ekip “bizim işimiz hangisi?” diye aramasın',
    whyBody:
      'Bu sayfa yönlendirme vaadini değil, ekip tarafındaki kuyruk disiplinini anlatır. Kat ve teknik kendi listesini görür, işi üstlenir, kısa notla kapatır. Grup sohbetindeki “ben bakıyorum” belirsizliği burada azalır.',
    steps: [
      { title: 'Kendi listeni gör', text: 'Departmana bağlı açık talepler ekranda durur.' },
      { title: 'Üstlen', text: 'IN_PROGRESS ile iş alınır; aynı işe iki kişinin girmesi zorlaşır.' },
      { title: 'Not düş', text: 'Gerekirse kısa ilerleme notu; front desk durumu okuyabilir.' },
      { title: 'Kapat', text: 'RESOLVED + sonuç. Geçmiş, “kim ne zaman bitirdi” sorusunu cevaplar.' },
    ],
    scopeDo: ['Departman kuyruğu', 'Üstlenme', 'Durum güncelleme', 'Sonuç notu'],
    scopeDont: ['Vardiya planlama', 'Stok / depo', 'Bordro'],
    faqs: [
      {
        q: 'Bildirim nasıl olacak?',
        a: 'Önce panel üzerinden takip. Mail ve WhatsApp bildirimleri Operasyon planında.',
      },
      {
        q: 'Bir kişi birden fazla departmanı görebilir mi?',
        a: 'Pilotta roller sade tutulur. Yetki ayrımı otel büyüdükçe netleşir.',
      },
    ],
  },
  'geri-bildirim': {
    stats: [
      { value: 'Şikâyet', label: 'iç talebe dönüşebilir' },
      { value: 'Övgü', label: 'öğrenme kaydı' },
      { value: 'İz', label: 'tekrarlayan konular' },
    ],
    why: 'Geri bildirimi “okudum” ile bırakmayın',
    whyBody:
      'Operasyon talebinden farklı bir iş: şikâyet ve övgüyü ayırmak. Olumsuzsa aksiyon doğabilir; olumluysa ekip neyin işe yaradığını görür. Amaç yorum botu değil, iç kalite döngüsüdür.',
    steps: [
      { title: 'Kaydet', text: 'Geri bildirim kaybolmadan yazılır.' },
      { title: 'Sınıflandır', text: 'Şikâyet mi, övgü mü, yoksa genel not mu?' },
      { title: 'Gerekirse talep aç', text: 'Olumsuz konu ilgili departmana iç iş olarak bağlanabilir.' },
      { title: 'Tekrarları gör', text: 'Aynı konu sık geliyorsa kök neden konuşulabilir.' },
    ],
    scopeDo: ['Geri bildirim kaydı', 'Şikâyet / övgü ayrımı', 'İç talebe bağlama'],
    scopeDont: ['Reklam kampanyası', 'Otomatik Google yorum çekimi', 'SEO araçları'],
    faqs: [
      {
        q: 'Google yorumları otomatik çekilir mi?',
        a: 'Hayır. Önce iç operasyon. Dış kanal bağları ihtiyaçla gelir.',
      },
      {
        q: 'Anonim bırakılabilir mi?',
        a: 'Alanlar otelinizin politikasına göre ayarlanır; pilotta esneklik vardır.',
      },
    ],
  },
  'operasyon-katmani': {
    stats: [
      { value: 'PMS yanı', label: 'yerine değil' },
      { value: 'Talep', label: 'tek odak' },
      { value: 'Kanal', label: 'sonra eklenir' },
    ],
    why: 'TellBoss’u hangi rafa koyacağınız',
    whyBody:
      'Bu sayfa ürün vaadini değil, konumlandırmayı netleştirir. Rezervasyon ve muhasebe PMS / diğer sistemlerde kalır. TellBoss, misafir ve ekip isteklerinin yönlendirildiği operasyon katmanıdır; kanal köprüleri bu katmanın üzerine gelir.',
    steps: [
      { title: 'Sınırı çiz', text: 'Rezervasyon ≠ talep. TellBoss ikincisine bakar.' },
      { title: 'Modeli kur', text: 'Departmanlar ve roller; talepler tek kayıt tipinde yaşar.' },
      { title: 'Tıkanmayı gör', text: 'Geciken işler görünür olmadan otomasyon anlamsızdır.' },
      { title: 'Kanal ekle', text: 'Mail / WhatsApp köprüleri, rutin oturunca Operasyon planında gelir.' },
    ],
    scopeDo: ['Talep operasyonu', 'Yönlendirme zemini', 'İzlenebilirlik', 'Kanal köprüsü için hazırlık'],
    scopeDont: ['PMS', 'Kanal yöneticisi', 'Muhasebe', 'Fiyat motoru'],
    faqs: [
      {
        q: 'Mevcut sistemlerle çalışır mı?',
        a: 'Önce bağımsız çalışır. Entegrasyonlar ihtiyaç kanıtlanınca gelir.',
      },
      {
        q: 'Neden ayrı bir katman?',
        a: 'PMS rezervasyon için tasarlanmıştır. Talep yönlendirme farklı bir operasyon problemidir.',
      },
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
