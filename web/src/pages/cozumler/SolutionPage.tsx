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
      { value: '1', label: 'giriş noktası' },
      { value: '3+', label: 'departman' },
      { value: '1', label: 'kayıt' },
    ],
    why: 'Misafir talebi dağınık kanallarda kaybolmasın',
    whyBody:
      'Portal tek kapı olur: talep yazılır, doğru ekibe düşer, cevap aynı kayda bağlanır. Uygulama indirtmeden sürtünmesiz bırakım hedeflenir.',
    steps: [
      { title: 'Talep yazılır', text: 'Misafir veya front desk ihtiyacı kısa bir kayıtla bırakır.' },
      { title: 'Yönlenir', text: 'İçerik ilgili departmana bağlanır; sohbet grubuna dağılmaz.' },
      { title: 'Yanıt döner', text: 'Ekip cevabı aynı kayda işler; front desk sonucu görür.' },
      { title: 'Kapanır', text: 'Durum RESOLVED olur; kim ne zaman kapattı iz bırakır.' },
    ],
    scopeDo: ['Talep alma', 'Departman yönlendirme', 'Durum takibi', 'Cevap kaydı'],
    scopeDont: ['Oda rezervasyonu', 'Ödeme alma', 'PMS yerine geçme'],
    faqs: [
      {
        q: 'Misafir uygulama indirir mi?',
        a: 'Hayır. Amaç sürtünmesiz talep bırakmaktır. Pilotta front desk de aynı kaydı açabilir.',
      },
      {
        q: 'Hangi talepler uygun?',
        a: 'Teknik, temizlik, minibar, genel istek — departman setinize göre. Rezervasyon ve ödeme bu çözümün dışı.',
      },
      {
        q: 'Mevcut WhatsApp grubunun yerini alır mı?',
        a: 'Amaç grubu kapatmak değil; talebi kayıtlı hale getirmek. Grup sohbeti takip için yetersiz kalır.',
      },
    ],
  },
  'front-office': {
    stats: [
      { value: '13', label: 'örnek talep tipi' },
      { value: '6', label: 'varsayılan departman' },
      { value: '0', label: 'kayıp not' },
    ],
    why: 'Telefon ve kâğıt notu yerine panel',
    whyBody:
      'Front desk her talebi çözmek zorunda değildir; doğru yere ulaştırmak zorundadır. Panel, sözlü aktarımın kırıldığı noktayı kapatır.',
    steps: [
      { title: 'Resepsiyon kaydı', text: 'Başlık, açıklama ve departman ile talebi saniyeler içinde açar.' },
      { title: 'Departman seçimi', text: 'İş ilgili ekibe bağlanır; yanlış elden geçmez.' },
      { title: 'Takip', text: 'Durumu misafire veya yöneticiye net söyler; “kim bakıyor?” azalır.' },
      { title: 'Kapanış', text: 'Sonuç kayda düşer; vardiya değişiminde bilgi kaybolmaz.' },
    ],
    scopeDo: ['Hızlı talep açma', 'Departmana atama', 'Durum görünürlüğü', 'Misafir bilgilendirme zemini'],
    scopeDont: ['Santral yazılımı', 'Check-in otomasyonu', 'Muhasebe'],
    faqs: [
      {
        q: 'Personel eğitimi uzun mu?',
        a: 'Pilot için temel akış kısa. Amaç ilk günden kayıt tutmak; form şişirmek değil.',
      },
      {
        q: 'Yoğun saatlerde yavaşlatır mı?',
        a: 'Alanlar bilerek az tutulur. Not yazmaktan hızlı bir kayıt hedefidir.',
      },
    ],
  },
  'departman-paneli': {
    stats: [
      { value: '15sn', label: 'hedeflenen yenileme' },
      { value: 'N', label: 'ekip kuyruğu' },
      { value: '1', label: 'kaynak gerçek' },
    ],
    why: 'Her ekip kendi işini görsün',
    whyBody:
      'Karışık grup sohbeti yerine panelli kuyruk. Kat, teknik ve diğer ekipler açık işleri net görür, üstlenir ve kapatır.',
    steps: [
      { title: 'Kuyruk', text: 'Departmana bağlı açık talepler listelenir.' },
      { title: 'Üstlen', text: 'IN_PROGRESS ile iş alınır; çift çalışma riski düşer.' },
      { title: 'İlerlet', text: 'Gerekirse kısa not düşülür; front desk durumu okur.' },
      { title: 'Kapat', text: 'RESOLVED + sonuç; geçmiş görünür kalır.' },
    ],
    scopeDo: ['Departman kuyruğu', 'Durum güncelleme', 'Gecikme görünürlüğü', 'Sonuç notu'],
    scopeDont: ['Vardiya planlama', 'Stok yönetimi', 'Personel bordrosu'],
    faqs: [
      {
        q: 'Bildirim nasıl olacak?',
        a: 'Önce panel üzerinden takip. Mail ve WhatsApp bildirimleri yol haritasında.',
      },
      {
        q: 'Bir kişi birden fazla departmanı görebilir mi?',
        a: 'Pilotta roller sade tutulur. Zincir ve yetki ayrımı büyüdükçe netleşir.',
      },
    ],
  },
  'geri-bildirim': {
    stats: [
      { value: '2', label: 'yol: iç / dış' },
      { value: '1', label: 'form' },
      { value: '∞', label: 'takip edilebilir kayıt' },
    ],
    why: 'Şikâyeti iç talebe, övgüyü öğrenmeye çevirin',
    whyBody:
      'Geri bildirim kaybolmasın. Olumsuzsa iç talep açılabilir; olumluysa ekip öğrenir. Her iki yol da iz bırakır.',
    steps: [
      { title: 'Topla', text: 'Geri bildirim tek form veya kayıttan alınır.' },
      { title: 'Ayır', text: 'Olumsuzsa ilgili departmana iç talep açılabilir.' },
      { title: 'Aksiyon', text: 'Ekip işi üstlenir; durum güncellenir.' },
      { title: 'İzle', text: 'Sonuç kayda bağlanır; tekrarlayan konular görünür hale gelir.' },
    ],
    scopeDo: ['Geri bildirim kaydı', 'İç talebe dönüştürme', 'Sonuç takibi'],
    scopeDont: ['Reklam kampanyası yönetimi', 'SEO / yorum botları'],
    faqs: [
      {
        q: 'Google yorumları otomatik çekilir mi?',
        a: 'Şimdilik hayır. Çekirdek önce iç operasyon. Dış kanal bağları ihtiyaçla gelir.',
      },
      {
        q: 'Anonim bırakılabilir mi?',
        a: 'Pilot tasarımında alanlar esnektir; otelinizin politikasına göre ayarlanır.',
      },
    ],
  },
  'operasyon-katmani': {
    stats: [
      { value: '0', label: 'PMS iddiası' },
      { value: '1', label: 'operasyon odağı' },
      { value: '∞', label: 'kanal potansiyeli' },
    ],
    why: 'TellBoss rezervasyon veya muhasebe değildir',
    whyBody:
      'Talep operasyonunu düzenler. PMS’nin yerini almaz; dağınık istekleri tek modele indirir ve kanal köprüleri için zemin kurar.',
    steps: [
      { title: 'Tanımla', text: 'Departmanlar ve roller netleşir.' },
      { title: 'Akıt', text: 'Talepleri tek kayıt modeline alın.' },
      { title: 'Ölç', text: 'Nerede tıkanıyor görün; geciken işler görünür olsun.' },
      { title: 'Genişlet', text: 'Mail/WhatsApp ve otomasyon, rutin oturunca eklenir.' },
    ],
    scopeDo: ['Talep operasyonu', 'Yönlendirme', 'İzlenebilirlik', 'Kanal köprüsü zemini'],
    scopeDont: ['PMS', 'Kanal yönetimi', 'Muhasebe', 'Fiyat motoru'],
    faqs: [
      {
        q: 'Mevcut sistemlerle çalışır mı?',
        a: 'Önce bağımsız çalışır. Entegrasyonlar ihtiyaç kanıtlanınca gelir.',
      },
      {
        q: 'Neden ayrı bir katman?',
        a: 'PMS rezervasyon için tasarlanmıştır. Talep yönlendirme farklı bir operasyon problemi.',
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
