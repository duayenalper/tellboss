/** Lead ve iletişim — üyelik yok; başvurular e-posta ile gelir. */
export const CONTACT_EMAIL = 'tellllbossss@gmail.com'

export const founder = {
  name: 'Alper',
  role: 'Kurucu',
  note: 'TellBoss şu an tek kişilik şahıs işletmesi olarak yürütülüyor.',
}

/** Sabit ürün dili — tüm sayfalar buradan beslenir. */
export const productCopy = {
  oneLiner: 'Ücretsiz kart menü, sonra hesapsız QR operasyon. Tahsilat sizde.',
  heroLede:
    'PDF’yi herkese ücretsiz kart menüye dönüştürün. Operasyon için Plus, portal / oda servisi için Premium — üyelik yok.',
  ladder: 'Standart: menü-only · Plus: sipariş / oda istekleri · Premium: portal + vitrin',
  publishBound:
    'Bu sürümde self-serve yayın paneli yok. Önizlemeyi siz görürsünüz; canlı QR yayınını TellBoss kurar.',
  noPayment: 'TellBoss kart / gateway almaz. Tahsilat kasada veya odaya yazdır.',
  ctaMenu: 'Ücretsiz menü aracı',
  ctaPlus: 'Plus başvur',
  ctaPremium: 'Premium başvur',
  ctaPlans: 'Paketleri gör',
}

export type PlanId = 'standart' | 'plus' | 'premium'

export const plans = [
  {
    id: 'standart' as const,
    name: 'Standart',
    priceMonthly: 'Ücretsiz',
    priceYearly: 'Ücretsiz',
    detail: 'Kafe & otel kancası · dijital menü + menü-only QR',
    points: [
      'Menü dijitalleştirici herkese ücretsiz',
      'Kart menü (kategori → alt kategori → ürün)',
      'Kafe: masa QR · menü-only',
      'Otel: oda QR · restoran/spa/bar menü-only',
      'Basit istek formu → işletme maili',
      'Canlı yayın TellBoss kurar (self-serve panel yok)',
    ],
    featured: false,
    cta: 'Ücretsiz menüye başla',
    applyTo: '/kayit',
  },
  {
    id: 'plus' as const,
    name: 'Plus',
    priceMonthly: 'Ücretli · Seviye 1',
    priceYearly: 'Ücretli · Seviye 1',
    detail: 'Kafe sipariş · otel oda istekleri',
    points: [
      'Standart’taki her şey',
      'Kafe: masa QR veya kasa/POS QR sipariş',
      'Sipariş kodu + canlı tahta',
      'Otel: oda istek kataloğu + departman kuyruğu',
      'Temel markalama',
      'Kurulum ve yayın birlikte açılır',
    ],
    featured: true,
    cta: 'Plus başvur',
    applyTo: '/giris?paket=plus',
  },
  {
    id: 'premium' as const,
    name: 'Premium',
    priceMonthly: 'Ücretli · Seviye 2',
    priceYearly: 'Ücretli · Seviye 2',
    detail: 'Portal · oda servisi · kafe vitrin & marka',
    points: [
      'Plus’taki her şey',
      'Otel: misafir portalı + oda servisi',
      'Kafe: sold-out, günün fırsatı, garson / hesap',
      'Sezon / ikinci menü + masa etiketleri',
      'Tam markalı yüzey · TR + EN',
      'Öncelikli kurulum ve yayın desteği',
    ],
    featured: false,
    cta: 'Premium başvur',
    applyTo: '/giris?paket=premium',
  },
]

export const featureMatrix = [
  { name: 'Menü dijitalleştirici', standart: true, plus: true, premium: true },
  { name: 'Menü-only QR (masa / oda)', standart: true, plus: true, premium: true },
  { name: 'İstek → işletme maili', standart: true, plus: true, premium: true },
  { name: 'Canlı yayın (TellBoss kurar)', standart: true, plus: true, premium: true },
  { name: 'Masadan / kasadan QR sipariş (kafe)', standart: false, plus: true, premium: true },
  { name: 'Sipariş kodu + canlı tahta', standart: false, plus: true, premium: true },
  { name: 'Oda istek kataloğu + departman (otel)', standart: false, plus: true, premium: true },
  { name: 'Misafir portalı + oda servisi', standart: false, plus: false, premium: true },
  { name: 'Sold-out / günün fırsatı / garson', standart: false, plus: false, premium: true },
  { name: 'Sezon menüsü + masa etiketleri', standart: false, plus: false, premium: true },
  { name: 'Tam markalama + TR/EN', standart: false, plus: false, premium: true },
  { name: 'Öncelikli kurulum', standart: false, plus: false, premium: true },
]

/** Planlanan ürün yetenekleri — özellikler sayfası */
export const plannedFeatures = [
  {
    title: 'Menü dijitalleştirici',
    text: 'Herkese ücretsiz: PDF’yi kategorili kart menüye çevirir.',
    tag: 'Standart',
  },
  {
    title: 'QR menü',
    text: 'Kafe masa veya otel oda QR ile menü-only yayın. Sipariş/talep kapalı.',
    tag: 'Standart',
  },
  {
    title: 'Masadan / kasadan sipariş',
    text: 'Plus: masa QR veya kasa/POS QR ile hesapsız sipariş; tahsilat sizde.',
    tag: 'Plus · Kafe',
  },
  {
    title: 'Sipariş kodu + QR',
    text: 'Her siparişte publicOrderCode; durum: alındı → hazırlanıyor → hazır → tamamlandı.',
    tag: 'Plus',
  },
  {
    title: 'Canlı tahta',
    text: 'Personel panelinde büyük yazı, tek dokunuş durum, sesli uyarı.',
    tag: 'Plus',
  },
  {
    title: 'İstek / şikayet',
    text: 'Standart’ta işletme mailine; Plus’ta departman kuyruğu.',
    tag: 'Standart+',
  },
  {
    title: 'Oda istek kataloğu',
    text: 'Plus (otel): housekeeping, teknik, amenity → departman kuyruğu.',
    tag: 'Plus · Otel',
  },
  {
    title: 'Oda servisi',
    text: 'Premium (otel): misafir portalında foto menü + sipariş kodu + tahta.',
    tag: 'Premium · Otel',
  },
  {
    title: 'Kafe vitrin & marka',
    text: 'Premium (kafe): sold-out, günün fırsatı, garson/hesap, sezon menüsü, masa etiketleri, TR+EN.',
    tag: 'Premium · Kafe',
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
  { id: 'season-menu', label: 'Sezon / ikinci menü', group: 'Kafe & ortak' },
  { id: 'table-labels', label: 'Masa etiketleri / masa haritası', group: 'Kafe & ortak' },
  { id: 'guest-request', label: 'İstek / şikayet formu (mail)', group: 'Kafe & ortak' },
  { id: 'dept-routing', label: 'Departman yönlendirme', group: 'Kafe & ortak' },
  { id: 'room-qr', label: 'Oda QR (menü-only)', group: 'Otel' },
  { id: 'room-requests', label: 'Oda istek kataloğu (Plus)', group: 'Otel' },
  { id: 'housekeeping', label: 'Housekeeping zamanlama / DND', group: 'Otel' },
  { id: 'room-service', label: 'Oda servisi / misafir portalı (Premium)', group: 'Otel' },
  { id: 'branding', label: 'Tam markalı misafir arayüzü', group: 'Marka' },
  { id: 'i18n', label: 'TR + EN misafir metinleri', group: 'Marka' },
  { id: 'priority-setup', label: 'Öncelikli kurulum / yayın', group: 'Marka' },
]

export const solutions = [
  {
    slug: 'qr-menu',
    title: 'QR menü',
    eyebrow: 'Kafe & otel · Standart (ücretsiz)',
    summary:
      'PDF’yi premium dijital menüye çevir; masa veya oda QR ile menü-only yayınla. Sipariş ve oda talebi kapalı.',
    hero: 'Önce menüyü güzelleştir — operasyonu sonra aç.',
  },
  {
    slug: 'masa-siparis',
    title: 'Masadan / kasadan sipariş',
    eyebrow: 'Kafe · Plus',
    summary: 'Masa QR veya kasa/POS QR ile hesapsız sipariş; kod + durum, tahsilat sizde.',
    hero: 'Misafir tarar, mutfak tahtaya düşer, kasa tahsil eder.',
  },
  {
    slug: 'oda-istekleri',
    title: 'Oda istekleri',
    eyebrow: 'Otel · Plus',
    summary:
      'Ücretli seviye 1: oda QR → istek kataloğu → departman kuyruğu. Ücretsiz katmanda yalnızca menü-only vardır.',
    hero: 'Odadaki istek doğru ekibe, durum görünür.',
  },
  {
    slug: 'misafir-portali',
    title: 'Misafir portalı',
    eyebrow: 'Otel · Premium',
    summary: 'Plus + oda servisi menüsü, sipariş kodu ve mutfak tahtası — ücretli seviye 2.',
    hero: 'Tek portal: istek ve oda servisi.',
  },
  {
    slug: 'departman-paneli',
    title: 'Departman paneli',
    eyebrow: 'Otel · Plus',
    summary: 'İstek ve şikayet kuyruğu: açık → işlemde → çözüldü. Oda istekleriyle birlikte gelir.',
    hero: 'Ekip kendi kuyruğunu görür ve kapatır.',
  },
]

export const socialProofDemo = [
  {
    venue: 'Sahil Butik Otel',
    quote: 'Önce oda QR menüyle başladık; Plus’ta istek kuyruğu, Premium’da oda servisi açıldı.',
    role: 'İşletme sahibi · örnek',
  },
  {
    venue: 'Köşe Kahve',
    quote: 'Ücretsiz menü yetti; siparişi Plus’ta açmayı planlıyoruz.',
    role: 'Kafe · örnek',
  },
  {
    venue: 'Ada Pansiyon',
    quote: 'Plus ile havlu ve klima istekleri departmana düşüyor; portal sonra gelir.',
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
    title: 'Üç katman: Standart · Plus · Premium',
    items: [
      'Ücretsiz: dijital menü + menü-only QR; canlı yayın TellBoss kurar',
      'Plus: kafe sipariş / otel oda istekleri',
      'Premium: portal + oda servisi; kafede vitrin, sezon menüsü, masa etiketleri',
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
      'Üyeliksiz Standart / Plus / Premium başvuru formu',
      'Üç paket fiyatlandırma',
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
    a: 'Evet. PDF’yi herkes dijital menüye çevirebilir; menü-only yayını Standart’ta ücretsizdir.',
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
    q: 'Standart, Plus ve Premium farkı nedir?',
    a: 'Standart: ücretsiz menü. Plus: kafe sipariş veya otel oda istekleri. Premium: otel oda servisi portalı + gelişmiş vitrin/marka.',
  },
  {
    q: 'Otelde katmanlar nasıl?',
    a: 'Ücretsiz menü-only → Plus oda istekleri + departman → Premium misafir portalı + oda servisi.',
  },
  {
    q: 'Menümü nasıl ileteyim?',
    a: 'Menü aracında PDF yükleyin, dijital menüyü önizleyin, indirip bize mail atın. Sisteme biz ekleriz.',
  },
  {
    q: 'Menüyü kendim yayınlayabilir miyim?',
    a: 'Bu sürümde self-serve yayın paneli yok. Önizlemeyi siz görürsünüz; canlı QR yayınını TellBoss kurar.',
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
  .filter((f) => f.tag.includes('Plus') || f.tag.includes('Premium'))
  .map((f) => ({ title: f.title, text: f.text }))
