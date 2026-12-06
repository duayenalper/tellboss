/** Lead ve iletişim — üyelik yok; başvurular e-posta ile gelir. */
export const CONTACT_EMAIL = 'tellllbossss@gmail.com'

export const founder = {
  name: 'Alper',
  role: 'Kurucu',
  note: 'TellBoss şu an tek kişilik şahıs işletmesi olarak yürütülüyor.',
}

export const plans = [
  {
    id: 'standart',
    name: 'Standart',
    priceMonthly: 'Ücretsiz',
    priceYearly: 'Ücretsiz',
    detail: 'Kafe & otel kancası · dijital menü + menü-only QR',
    points: [
      'Menü dijitalleştirici herkese ücretsiz',
      'Premium görünümlü dijital menü (kategori → kart)',
      'Kafe: masa QR · menü-only',
      'Otel: oda QR · restoran/spa/bar menü-only',
      'Basit istek formu → işletme maili',
      'Sipariş ve oda talebi kapalı',
    ],
    featured: true,
    cta: 'Ücretsiz menüye başla',
  },
  {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 'Ücretli',
    priceYearly: 'Ücretli',
    detail: 'Kafe sipariş · otel oda istekleri / oda servisi',
    points: [
      'Standart’taki her şey',
      'Kafe: masa QR veya kasa/POS QR sipariş',
      'Sipariş kodu + canlı tahta + sold-out',
      'Otel Paket 1: oda istek kataloğu + departman kuyruğu',
      'Otel Paket 2: misafir portalı + oda servisi',
      'Günün fırsatı · tam markalama',
    ],
    featured: false,
    cta: 'Premium’a geç',
  },
]

export const featureMatrix = [
  { name: 'Menü dijitalleştirici (herkese ücretsiz)', standart: true, premium: true },
  { name: 'Premium görünümlü dijital menü', standart: true, premium: true },
  { name: 'Masa / oda QR menü-only', standart: true, premium: true },
  { name: 'İstek → işletme maili', standart: true, premium: true },
  { name: 'Masadan / kasadan QR sipariş (kafe)', standart: false, premium: true },
  { name: 'Sipariş kodu + canlı tahta', standart: false, premium: true },
  { name: 'Oda istek kataloğu (otel Paket 1)', standart: false, premium: true },
  { name: 'Departman routing + kuyruk', standart: false, premium: true },
  { name: 'Misafir portalı + oda servisi (Paket 2)', standart: false, premium: true },
  { name: 'Sold-out / günün fırsatı', standart: false, premium: true },
  { name: 'Tam markalama', standart: false, premium: true },
]

/** Planlanan ürün yetenekleri — özellikler sayfası */
export const plannedFeatures = [
  {
    title: 'Menü dijitalleştirici',
    text: 'Herkese ücretsiz: PDF’yi premium görünümlü, kategorili dijital menüye çevirir.',
    tag: 'Standart',
  },
  {
    title: 'QR menü',
    text: 'Kafe masa veya otel oda QR ile menü-only yayın. Sipariş/talep kapalı; görünüm premium.',
    tag: 'Standart',
  },
  {
    title: 'Masadan / kasadan sipariş',
    text: 'Kafe Premium: masa QR veya kasa/POS QR ile hesapsız sipariş; tahsilat sizde.',
    tag: 'Premium · Kafe',
  },
  {
    title: 'Sipariş kodu + QR',
    text: 'Her siparişte publicOrderCode; durum: alındı → hazırlanıyor → hazır → tamamlandı.',
    tag: 'Premium',
  },
  {
    title: 'Canlı tahta',
    text: 'Personel panelinde büyük yazı, tek dokunuş durum, sesli uyarı.',
    tag: 'Premium',
  },
  {
    title: 'İstek / şikayet',
    text: 'Standart’ta işletme mailine; Premium’da departman kuyruğu.',
    tag: 'Standart+',
  },
  {
    title: 'Oda istek kataloğu',
    text: 'Ücretli otel ürünü (Paket 1): housekeeping, teknik, amenity → departman kuyruğu.',
    tag: 'Premium · Otel',
  },
  {
    title: 'Oda servisi',
    text: 'Ücretli otel ürünü (Paket 2): misafir portalında foto menü + sipariş kodu + tahta.',
    tag: 'Premium · Otel',
  },
  {
    title: 'Günün fırsatı',
    text: 'Tek vitrin veya tek indirim kuralı + zaman penceresi.',
    tag: 'Premium',
  },
]

/** Başvuru formunda varsayılan seçili hizmetler — olmayanı çarpı ile çıkar */
export const serviceCatalog = [
  { id: 'digital-menu', label: 'Dijital menü', group: 'Kafe & ortak' },
  { id: 'menu-digitizer', label: 'Menü dijitalleştirici', group: 'Kafe & ortak' },
  { id: 'table-qr', label: 'Masa QR (menü)', group: 'Kafe & ortak' },
  { id: 'table-order', label: 'Masadan sipariş', group: 'Kafe & ortak' },
  { id: 'pos-qr-order', label: 'Kasa / POS QR sipariş', group: 'Kafe & ortak' },
  { id: 'order-board', label: 'Canlı sipariş tahtası', group: 'Kafe & ortak' },
  { id: 'sold-out', label: 'Sold-out / günün fırsatı', group: 'Kafe & ortak' },
  { id: 'call-waiter', label: 'Garson çağır / hesap iste', group: 'Kafe & ortak' },
  { id: 'guest-request', label: 'İstek / şikayet formu (mail)', group: 'Kafe & ortak' },
  { id: 'dept-routing', label: 'Departman yönlendirme', group: 'Kafe & ortak' },
  { id: 'room-qr', label: 'Oda QR (menü-only)', group: 'Otel' },
  { id: 'room-requests', label: 'Oda istek kataloğu (Paket 1)', group: 'Otel' },
  { id: 'housekeeping', label: 'Housekeeping zamanlama / DND', group: 'Otel' },
  { id: 'room-service', label: 'Oda servisi / misafir portalı (Paket 2)', group: 'Otel' },
  { id: 'branding', label: 'Tam markalı misafir arayüzü', group: 'Marka' },
  { id: 'i18n', label: 'TR + EN misafir metinleri', group: 'Marka' },
]

export const solutions = [
  {
    slug: 'qr-menu',
    title: 'QR menü',
    eyebrow: 'Kafe & otel · Ücretsiz',
    summary:
      'PDF’yi premium dijital menüye çevir; masa veya oda QR ile menü-only yayınla. Sipariş ve oda talebi kapalı.',
    hero: 'Önce menüyü güzelleştir — operasyonu sonra aç.',
  },
  {
    slug: 'masa-siparis',
    title: 'Masadan / kasadan sipariş',
    eyebrow: 'Kafe · Premium',
    summary: 'Masa QR veya kasa/POS QR ile hesapsız sipariş; kod + durum, tahsilat sizde.',
    hero: 'Misafir tarar, mutfak tahtaya düşer, kasa tahsil eder.',
  },
  {
    slug: 'oda-istekleri',
    title: 'Oda istekleri',
    eyebrow: 'Otel · Premium Paket 1',
    summary:
      'Ücretli otel ürünü: oda QR → istek kataloğu → departman kuyruğu. Ücretsiz katmanda yalnızca menü-only vardır.',
    hero: 'Odadaki istek doğru ekibe, durum görünür.',
  },
  {
    slug: 'misafir-portali',
    title: 'Misafir portalı',
    eyebrow: 'Otel · Premium Paket 2',
    summary: 'Paket 1 + oda servisi menüsü, sipariş kodu ve mutfak tahtası.',
    hero: 'Tek portal: istek ve oda servisi.',
  },
  {
    slug: 'departman-paneli',
    title: 'Departman paneli',
    eyebrow: 'Otel · Premium',
    summary: 'İstek ve şikayet kuyruğu: açık → işlemde → çözüldü. Oda istekleriyle birlikte gelir.',
    hero: 'Ekip kendi kuyruğunu görür ve kapatır.',
  },
]

export const socialProofDemo = [
  {
    venue: 'Sahil Butik Otel',
    quote: 'Önce oda QR ile restoran menüsünü ücretsiz yayınladık; istek kuyruğunu Premium’da açtık.',
    role: 'İşletme sahibi · örnek',
  },
  {
    venue: 'Köşe Kahve',
    quote: 'Masa QR menü yeterliydi; siparişi Premium’da açmayı planlıyoruz.',
    role: 'Kafe · örnek',
  },
  {
    venue: 'Ada Pansiyon',
    quote: 'Ücretsiz menüyle başladık; havlu ve klima istekleri departman paneline düşüyor.',
    role: 'Resepsiyon · örnek',
  },
]

export const blogPosts = [
  {
    slug: 'otel-talep-yonetimi-neden-dagilir',
    title: 'Otel talep yönetimi neden dağılır?',
    excerpt: 'WhatsApp grupları, notlar ve sözlü aktarımın ortak kırılma noktaları.',
    date: '2026-03-12',
    topic: 'Operasyon',
  },
  {
    slug: 'front-desk-ile-departman-arasinda-kopru',
    title: 'Front desk ile departman arasında köprü',
    excerpt: 'Talebi doğru kişiye ulaştırmak için sade bir kayıt modeli.',
    date: '2026-02-28',
    topic: 'Front office',
  },
  {
    slug: 'misafir-cevabini-kaybetmeden-kapatmak',
    title: 'Misafir cevabını kaybetmeden kapatmak',
    excerpt: 'Cevap döngüsü olmadan talep yönetimi yarım kalır.',
    date: '2026-02-10',
    topic: 'Deneyim',
  },
  {
    slug: 'pilot-kurulumunda-ilk-hafta',
    title: 'Pilot kurulumunda ilk hafta',
    excerpt: 'Departmanlar, roller ve örnek talep setiyle hızlı başlangıç.',
    date: '2026-01-22',
    topic: 'Kurulum',
  },
]

export const changelog = [
  {
    date: '2026-12-06',
    title: 'Ücretsiz menü · ücretli operasyon',
    items: [
      'Kafe & otel: ücretsiz dijital menü + menü-only QR',
      'Kafe Premium: masa / kasa QR sipariş',
      'Otel Premium: Paket 1 oda istekleri · Paket 2 oda servisi',
    ],
  },
  {
    date: '2026-12-06',
    title: 'Menü dijitalleştirici',
    items: [
      'PDF’den ürün + görsel eşleme',
      'Kategori → alt kategori → kart hiyerarşisi',
      'Menü indir → TellBoss’a mail ile ilet',
    ],
  },
  {
    date: '2026-12-06',
    title: 'Başvuru formu ve paket sadeleşmesi',
    items: [
      'Üyeliksiz Standart / Premium başvuru formu',
      'İki paket fiyatlandırma',
      'Çözümler MVP planına hizalandı',
    ],
  },
  {
    date: '2026-03-01',
    title: 'Marka sitesi ve çok sayfalı yapı',
    items: ['Pazarlama sitesi yenilendi', 'Çözüm ve yasal sayfalar eklendi'],
  },
]

export const homeFaqs = [
  {
    q: 'Menü aracı gerçekten ücretsiz mi?',
    a: 'Evet. PDF’yi herkes dijital menüye çevirebilir; premium görünümlü menü-only yayını Standart’ta ücretsizdir.',
  },
  {
    q: 'Üye olmam gerekiyor mu?',
    a: 'Hayır. Formu doldurursunuz; başvuru bize e-posta olarak gelir. Hesap açmadan ilerleriz.',
  },
  {
    q: 'TellBoss ödeme alır mı?',
    a: 'Hayır. Misafir siparişinde kart/gateway yok. Tahsilat kasada veya otelin kendi sürecinde.',
  },
  {
    q: 'Standart ile Premium farkı nedir?',
    a: 'Standart: ücretsiz dijital menü + menü-only QR. Kafe Premium: masa/kasa sipariş. Otel Premium: oda istekleri (Paket 1) veya misafir portalı + oda servisi (Paket 2).',
  },
  {
    q: 'Otelde ücretsiz / ücretli ne?',
    a: 'Ücretsiz: menü dijitalleştirici + oda QR menü-only + istek maili. Ücretli: oda istek kataloğu + departman kuyruğu; bir üstte oda servisi portalı.',
  },
  {
    q: 'Menümü nasıl ileteyim?',
    a: 'Menü aracında PDF yükleyin, dijital menüyü önizleyin, indirip bize mail atın. Sisteme biz ekleriz.',
  },
]

export const legalPages = [
  { slug: 'kvkk', title: 'KVKK' },
  { slug: 'aydinlatma-metni', title: 'Aydınlatma Metni' },
  { slug: 'gizlilik-politikasi', title: 'Gizlilik Politikası' },
  { slug: 'cerez-politikasi', title: 'Çerez Politikası' },
  { slug: 'kullanim-sartlari', title: 'Kullanım Şartları' },
  { slug: 'mesafeli-satis-sozlesmesi', title: 'Mesafeli Satış Sözleşmesi' },
  { slug: 'teslimat-iade', title: 'Teslimat ve İade' },
]

/** Geriye dönük importlar */
export const liveFeatures = plannedFeatures.filter((f) => f.tag.includes('Standart')).map((f) => ({
  title: f.title,
  text: f.text,
}))
export const roadmapFeatures = plannedFeatures
  .filter((f) => f.tag.includes('Premium'))
  .map((f) => ({ title: f.title, text: f.text }))
