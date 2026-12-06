export const plans = [
  {
    id: 'pilot',
    name: 'Pilot',
    priceMonthly: 'Ücretsiz',
    priceYearly: 'Ücretsiz',
    detail: 'Tek otel · temel talep akışı',
    points: ['Talep oluşturma', 'Departman yönlendirme', 'Durum takibi', 'Kurulum desteği'],
    featured: true,
    cta: 'Pilot başlat',
  },
  {
    id: 'ops',
    name: 'Operasyon',
    priceMonthly: 'Yakında',
    priceYearly: 'Yakında',
    detail: 'Tek otel · kanal + otomasyon',
    points: ['Pilot’daki her şey', 'Mail / WhatsApp köprüsü', 'Otomatik yönlendirme', 'Cevap yakalama'],
    cta: 'Bilgi al',
  },
  {
    id: 'chain',
    name: 'Zincir',
    priceMonthly: 'Özel',
    priceYearly: 'Özel',
    detail: 'Çok otelli yapılar',
    points: ['Merkezi yönetim', 'Otel bazlı ekipler', 'Raporlama', 'Öncelikli destek'],
    cta: 'Teklif iste',
  },
]

export const featureMatrix = [
  { name: 'Talep oluşturma', pilot: true, ops: true, chain: true },
  { name: 'Departman yönlendirme', pilot: true, ops: true, chain: true },
  { name: 'Durum takibi', pilot: true, ops: true, chain: true },
  { name: 'Mail / WhatsApp köprüsü', pilot: false, ops: true, chain: true },
  { name: 'Otomatik yönlendirme', pilot: false, ops: true, chain: true },
  { name: 'Cevap yakalama', pilot: false, ops: true, chain: true },
  { name: 'Çok otel yönetimi', pilot: false, ops: false, chain: true },
  { name: 'Raporlama', pilot: false, ops: false, chain: true },
]

export const liveFeatures = [
  {
    title: 'Talep kaydı',
    text: 'Başlık, açıklama, departman ve durum tek kayıtta tutulur.',
  },
  {
    title: 'Departman yönlendirme',
    text: 'Talebi ilgili ekibe bağlayın; yanlış elden geçmesin.',
  },
  {
    title: 'Durum akışı',
    text: 'OPEN → IN_PROGRESS → RESOLVED ile görünür takip.',
  },
  {
    title: 'Ek dosya (URL)',
    text: 'Kanıt veya görseli talebe bağlayın.',
  },
]

export const roadmapFeatures = [
  {
    title: 'Mail köprüsü',
    text: 'Giden mail ve gelen cevabı aynı ticket’a işleme.',
  },
  {
    title: 'WhatsApp kanalı',
    text: 'Çalışana mesaj, cevabı sisteme geri alma.',
  },
  {
    title: 'Akıllı yönlendirme',
    text: 'İçeriğe göre otomatik departman/kişi önerisi.',
  },
  {
    title: 'Rol bazlı yetki',
    text: 'Front desk, agent, supervisor ayrımı.',
  },
]

export const solutions = [
  {
    slug: 'misafir-portali',
    title: 'Misafir talep portali',
    eyebrow: 'Misafir deneyimi',
    summary: 'Odadaki isteği kayıtsız bırakmayın. Pilotta front desk de aynı modeli kullanır.',
    hero: 'Misafir isteği için sürtünmesiz bir giriş yüzeyi.',
  },
  {
    slug: 'front-office',
    title: 'Front office dijitallesme',
    eyebrow: 'Resepsiyon',
    summary: 'Telefon sonrası talebi saniyeler içinde sabitleyin; vardiyada kaybolmasın.',
    hero: 'Yoğun saatte hızlı kayıt, vardiyada süreklilik.',
  },
  {
    slug: 'departman-paneli',
    title: 'Departman paneli',
    eyebrow: 'Operasyon',
    summary: 'Kat ve teknik kendi kuyruğunu görür, üstlenir, kapatır.',
    hero: 'Ekip tarafında kuyruk disiplini.',
  },
  {
    slug: 'geri-bildirim',
    title: 'Geri bildirim yönlendirme',
    eyebrow: 'Kalite',
    summary: 'Şikâyeti aksiyona, övgüyü öğrenmeye ayırın.',
    hero: 'Geri bildirimi iç kalite döngüsüne bağlayın.',
  },
  {
    slug: 'operasyon-katmani',
    title: 'Operasyon katmanı',
    eyebrow: 'Konumlandırma',
    summary: 'Rezervasyon PMS’de kalır; talep yönlendirme TellBoss’ta yaşar.',
    hero: 'TellBoss’u hangi rafa koyacağınız.',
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
    date: '2026-03-06',
    title: 'İçerik ve sayfa derinliği',
    items: [
      'Blog yazıları ve yasal metinler tamamlandı',
      'Demo, çözüm ve hakkında sayfaları güçlendirildi',
      'Auth ve iletişim kopyaları netleştirildi',
    ],
  },
  {
    date: '2026-03-01',
    title: 'Marka sitesi ve çok sayfalı yapı',
    items: ['Pazarlama sitesi yenilendi', 'Çözüm ve yasal sayfalar eklendi', 'Fiyat karşılaştırma tablosu'],
  },
  {
    date: '2026-01-15',
    title: 'Talep çekirdeği',
    items: ['Complaint CRUD', 'Departman listesi', 'Durum güncelleme'],
  },
  {
    date: '2025-12-01',
    title: 'Kimlik ve başlangıç',
    items: ['JWT auth', 'Prisma şema', 'Mobil iskelet'],
  },
]

export const homeFaqs = [
  {
    q: 'TellBoss ne yapar?',
    a: 'Otel taleplerini alır, ilgili departmana bağlar ve durumu tek kayıtta tutar.',
  },
  {
    q: 'Kim kullanır?',
    a: 'Front desk talebi açar; kat, teknik ve diğer ekipler kendi kuyruğunu yönetir. Yönetici geciken işi görür.',
  },
  {
    q: 'Mail ve WhatsApp var mı?',
    a: 'Operasyon planında. Pilot önce kayıt ve durum takibini oturtur.',
  },
  {
    q: 'PMS’nin yerini alır mı?',
    a: 'Hayır. Rezervasyon ve muhasebe başka sistemlerde kalır; TellBoss talep operasyonuna bakar.',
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
