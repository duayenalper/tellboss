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
    detail: 'Herkese açık · PDF’yi premium görünümlü dijital menüye çevir',
    points: [
      'Menü dijitalleştirici herkese ücretsiz',
      'Premium görünümlü dijital menü (kategori → kart)',
      'Masa / oda QR ile menü-only yayın',
      'Sipariş kapalı — misafir yalnızca gezer',
      'İstek formu → işletme maili',
      'Tek şablon markalama',
    ],
    featured: true,
    cta: 'Ücretsiz menüye başla',
  },
  {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 'Ücretli',
    priceYearly: 'Ücretli',
    detail: 'Masadan veya kasadan QR ile sipariş',
    points: [
      'Standart’taki her şey',
      'Masa QR → hesapsız sipariş',
      'Kasa / POS QR → hızlı sipariş hattı',
      'Sipariş kodu + durum takibi',
      'Canlı sipariş tahtası + sold-out',
      'Günün fırsatı',
      'Departman routing',
      'Otel: oda istekleri + (portalda) oda servisi',
      'Tam markalı misafir arayüzü',
    ],
    featured: false,
    cta: 'Premium sipariş aç',
  },
]

export const featureMatrix = [
  { name: 'Menü dijitalleştirici (herkese ücretsiz)', standart: true, premium: true },
  { name: 'Premium görünümlü dijital menü', standart: true, premium: true },
  { name: 'Menü-only QR (sipariş kapalı)', standart: true, premium: true },
  { name: 'İstek → işletme maili', standart: true, premium: true },
  { name: 'Masadan QR sipariş', standart: false, premium: true },
  { name: 'Kasadan / POS QR sipariş', standart: false, premium: true },
  { name: 'Sipariş kodu + durum', standart: false, premium: true },
  { name: 'Canlı sipariş tahtası', standart: false, premium: true },
  { name: 'Sold-out / günün fırsatı', standart: false, premium: true },
  { name: 'Departman routing + kuyruk', standart: false, premium: true },
  { name: 'Oda istek kataloğu', standart: false, premium: true },
  { name: 'Oda servisi (portal)', standart: false, premium: true },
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
    text: 'Masa veya oda QR ile menü-only yayın. Sipariş kapalı kalır; görünüm premium.',
    tag: 'Standart',
  },
  {
    title: 'Masadan / kasadan sipariş',
    text: 'Premium’da masa QR veya kasa/POS QR ile hesapsız sipariş; tahsilat sizde.',
    tag: 'Premium',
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
    text: 'Housekeeping, teknik, amenity, resepsiyon kısayolları — otel Paket 1.',
    tag: 'Premium · Otel',
  },
  {
    title: 'Oda servisi',
    text: 'Foto menü, sold-out, mutfak tahtası — otel Misafir Portalı.',
    tag: 'Premium · Portal',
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
  { id: 'room-qr', label: 'Oda QR', group: 'Otel' },
  { id: 'room-requests', label: 'Oda istek kataloğu', group: 'Otel' },
  { id: 'housekeeping', label: 'Housekeeping zamanlama / DND', group: 'Otel' },
  { id: 'room-service', label: 'Oda servisi menüsü', group: 'Otel' },
  { id: 'branding', label: 'Tam markalı misafir arayüzü', group: 'Marka' },
  { id: 'i18n', label: 'TR + EN misafir metinleri', group: 'Marka' },
]

export const solutions = [
  {
    slug: 'qr-menu',
    title: 'QR menü',
    eyebrow: 'Kafe · Ücretsiz',
    summary: 'PDF’yi premium dijital menüye çevir; masa QR ile yayınla. Sipariş kapalı.',
    hero: 'Önce menüyü güzelleştir — siparişi sonra aç.',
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
    eyebrow: 'Otel · Paket 1',
    summary: 'Oda QR, istek kataloğu, departman paneli. Oda servisi yok.',
    hero: 'Odadaki istek doğru ekibe, durum görünür.',
  },
  {
    slug: 'misafir-portali',
    title: 'Misafir portalı',
    eyebrow: 'Otel · Paket 2',
    summary: 'Oda istekleri + oda servisi menüsü ve sipariş kodu.',
    hero: 'Tek portal: istek ve oda servisi.',
  },
  {
    slug: 'departman-paneli',
    title: 'Departman paneli',
    eyebrow: 'Operasyon',
    summary: 'İstek ve şikayet kuyruğu: açık → işlemde → çözüldü.',
    hero: 'Ekip kendi kuyruğunu görür ve kapatır.',
  },
]

export const socialProofDemo = [
  {
    venue: 'Sahil Butik Otel',
    quote: 'Oda istekleri WhatsApp’tan çıktı; kat ekibi kendi listesini görüyor.',
    role: 'İşletme sahibi · örnek',
  },
  {
    venue: 'Köşe Kahve',
    quote: 'Masa QR menü yeterliydi; siparişi Premium’da açmayı planlıyoruz.',
    role: 'Kafe · örnek',
  },
  {
    venue: 'Ada Pansiyon',
    quote: 'Misafir hesap açmadan havlu ve klima isteğini bıraktı.',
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
    title: 'Ücretsiz menü · ücretli sipariş',
    items: [
      'Menü dijitalleştirici herkese ücretsiz konumlandı',
      'Standart = premium görünümlü menü-only QR',
      'Premium = masa veya kasa/POS QR sipariş',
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
    a: 'Standart: ücretsiz dijital menü + menü-only QR. Premium: masa veya kasa/POS QR ile sipariş, tahta, kuyruk.',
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
