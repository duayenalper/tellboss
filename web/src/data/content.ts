export const blogBodies: Record<string, { headings: string[]; paragraphs: string[] }[]> = {
  'otel-talep-yonetimi-neden-dagilir': [
    {
      headings: ['Dağınık kanal, dağınık gerçek'],
      paragraphs: [
        'Otelde talep çoğu zaman tek bir yerde doğmaz. Misafir resepsiyonu arar, kat görevlisi WhatsApp grubuna yazar, teknik ekip kendi not defterine bakar. Her kanal hızlı görünür; hiçbiri ortak gerçek sunmaz.',
        'Sonuç bilinen bir sahneyle biter: “Kim bakıyor?”, “Cevap verildi mi?”, “Bu iş kime düştü?” Sorular çoğaldıkça misafir bekler, ekip birbirini arar, yönetici ise sonradan öğrenir.',
      ],
    },
    {
      headings: ['Sözlü aktarımın maliyeti'],
      paragraphs: [
        'Sözlü veya sohbet tabanlı aktarım vardiya değişiminde kırılır. Sabah açılan talep akşam unutulabilir. Kayıt yoksa gecikme görünmez; görünmeyen gecikme de yönetilemez.',
        'Bu yazının konusu ürün özelliği değil, kırılma noktasıdır: ortak kayıt olmadan hız, sadece gürültüyü hızlandırır.',
      ],
    },
    {
      headings: ['Önce modeli sadeleştirin'],
      paragraphs: [
        'İlk adım yeni bir kanal açmak değil, mevcut karmaşayı tek modele indirmektir. Aç → ilgili ekibe bağla → kapat. Bu üç adım oturmadan otomasyon eklemek gürültüyü büyütür.',
        'Pilot haftasında amaç mükemmel süreç değil; görünür süreçtir. Birkaç gerçek talebi bu modele alın; tıkanan yerler kendiliğinden ortaya çıkar.',
      ],
    },
  ],
  'front-desk-ile-departman-arasinda-kopru': [
    {
      headings: ['Resepsiyon köprüdür, depo değildir'],
      paragraphs: [
        'Front desk her talebi çözmek zorunda değildir; doğru yere ulaştırmak zorundadır. Telefonu kapatıp not bırakmak köprü kurmaz. Köprü, talebin departman listesine düşmesi ve durumunun izlenebilir olmasıdır.',
        'İyi bir köprü üç şeyi taşır: ne istendiği, nereye gittiği, şu an hangi durumda olduğu. Bunlardan biri eksikse misafire net cevap verilemez.',
      ],
    },
    {
      headings: ['Sade alan seti'],
      paragraphs: [
        'Karmaşık formlar front desk hızını öldürür. Pilot için yeterli alanlar azdır: başlık, açıklama, departman. Durum alanları iş ilerleyince güncellenir.',
        'Departman tarafında da aynı sadelik gerekir: kuyruğu gör, üstlen, kapat. Ek adımlar ancak tekrarlayan ihtiyaç kanıtlanınca eklenir.',
      ],
    },
    {
      headings: ['Köprü kırılınca tipik sahne'],
      paragraphs: [
        'Misafir aynı soruyu ikinci kez sorar. Resepsiyon tekrar arar. Teknik ekip “bizim işimiz değil” der. Ortak kayıtta bu üç sahne tek izde birleşir; tartışma azalır, takip artar.',
      ],
    },
  ],
  'misafir-cevabini-kaybetmeden-kapatmak': [
    {
      headings: ['Açmak yetmez, kapatmak gerekir'],
      paragraphs: [
        'Talep açılıp cevap kayda bağlanmazsa sistem yarım kalır. Misafir “ne oldu?” diye sorduğunda front desk yine kanalları tarar. Kapanış disiplini, operasyonun görünür kısmıdır.',
        'İyi bir kapanış iki parçalıdır: durum RESOLVED olur ve mümkünse kısa bir sonuç notu düşer. Böylece hem ekip hem yönetim aynı sonucu görür.',
      ],
    },
    {
      headings: ['Kişisel sohbette kalan cevap'],
      paragraphs: [
        'Cevap WhatsApp’ta veya telefonda kalırsa bir sonraki vardiya onu bulamaz. Alışkanlık şudur: sonuç kayda yazılır; sohbet yalnızca hız için kullanılır.',
        'Mail veya WhatsApp köprüleri ileride aynı mantığa oturur: giden mesaj bir kayda bağlıdır, gelen yanıt da o kayda yazılır. Köprüden önce kapanış disiplini şarttır; aksi halde kanal sadece dağınıklığı çoğaltır.',
      ],
    },
  ],
  'pilot-kurulumunda-ilk-hafta': [
    {
      headings: ['1. gün: harita'],
      paragraphs: [
        'Önce departman listesini netleştirin. Resepsiyon, kat hizmetleri, teknik servis ve yiyecek-içecek çoğu otelde yeterlidir. Kullanıcıları front desk ve ilgili ekipler olarak ayırın.',
        'Listeyi şişirmeyin. Az departmanla başlamak, yanlış atamayı daha çabuk fark ettirir.',
      ],
    },
    {
      headings: ['2–3. gün: örnek talepler'],
      paragraphs: [
        'Gerçekçi örnekler açın: klima arızası, oda temizliği, mini bar eksikliği. Her birini doğru departmana bağlayın. Ekip paneli nasıl göreceğini burada öğrenir.',
        'Mümkünse bir talebi baştan sona kapatın. Açık kalan örnekler eğitimi yarım bırakır.',
      ],
    },
    {
      headings: ['4–7. gün: rutin'],
      paragraphs: [
        'Günün belirli saatlerinde açık talepleri birlikte gözden geçirin. Tıkanan işler görünür hale gelsin. Otomasyon ve kanal entegrasyonları bu rutin oturduktan sonra gelir.',
        'Hafta sonunda üç soruyu yanıtlayın: hangi talep tipi en sık geldi, hangi departman gecikti, hangi alan gereksiz kaldı. Cevaplar bir sonraki haftanın sadeleştirmesini belirler.',
      ],
    },
  ],
}

export const legalBodies: Record<
  string,
  { intro: string; sections: { title: string; paragraphs: string[] }[] }
> = {
  kvkk: {
    intro:
      'Bu metin, TellBoss markası altında şahıs işletmesi olarak sunulan hizmetlerde kişisel verilerin 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) çerçevesinde işlenmesine ilişkin genel bilgilendirmeyi amaçlar. Nihai metin gerektiğinde hukuk danışmanıyla kesinleştirilir.',
    sections: [
      {
        title: 'Veri sorumlusu',
        paragraphs: [
          'Veri sorumlusu, TellBoss markasını işleten şahıs işletmesidir (Alper). İletişim: tellllbossss@gmail.com',
        ],
      },
      {
        title: 'İşlenen veriler',
        paragraphs: [
          'Başvuru formları ve iletişim sırasında ad-soyad, e-posta, telefon, işletme adı, şehir ve seçilen hizmet listesi işlenebilir. Destek yazışmaları da kayda alınabilir. Zorunlu üyelik hesabı yoktur.',
        ],
      },
      {
        title: 'İşleme amaçları',
        paragraphs: [
          'Veriler; başvurunun alınması, kurulumun planlanması, destek, güvenlik ve yasal yükümlülükler için işlenir. Pazarlama iletişimi ayrıca açık rızaya dayanır.',
        ],
      },
      {
        title: 'Haklarınız',
        paragraphs: [
          'KVKK md. 11 kapsamında verilerinize erişme, düzeltme, silme, işlemeyi kısıtlama ve itiraz etme haklarına sahipsiniz. Taleplerinizi tellllbossss@gmail.com adresine iletebilirsiniz.',
        ],
      },
    ],
  },
  'aydinlatma-metni': {
    intro:
      'Bu aydınlatma metni, TellBoss web sitesini ziyaret eden ve ürünü kullanan kişileri bilgilendirmek için hazırlanmıştır.',
    sections: [
      {
        title: 'Toplanma yöntemi',
        paragraphs: [
          'Veriler; formlar, hesap kaydı, destek kanalları ve çerezler aracılığıyla elektronik ortamda toplanabilir.',
        ],
      },
      {
        title: 'Hukuki sebepler',
        paragraphs: [
          'İşleme; sözleşmenin kurulması/ifası, meşru menfaat, hukuki yükümlülük ve gerektiğinde açık rıza hukuki sebeplerine dayanabilir.',
        ],
      },
      {
        title: 'Aktarım',
        paragraphs: [
          'Altyapı sağlayıcıları (barındırma, e-posta) ile sınırlı ve amaçla bağlı aktarım yapılabilir. Yurt dışı aktarım varsa ilgili güvenceler sağlanır.',
        ],
      },
    ],
  },
  'gizlilik-politikasi': {
    intro:
      'TellBoss gizliliğe saygı duyar. Bu politika, hangi bilgileri neden topladığımızı ve nasıl koruduğumuzu açıklar.',
    sections: [
      {
        title: 'Topladığımız bilgiler',
        paragraphs: [
          'Hesap bilgileri, kullanım verileri, talep içerikleri ve destek yazışmaları. Zorunlu olmayan alanlar işaretlenir.',
        ],
      },
      {
        title: 'Kullanım',
        paragraphs: [
          'Bilgiler hizmeti sunmak, güvenliği sağlamak, ürünü iyileştirmek ve yasal yükümlülükleri yerine getirmek için kullanılır. Veriyi satmayız.',
        ],
      },
      {
        title: 'Saklama ve güvenlik',
        paragraphs: [
          'Veriler, işleme amacı ortadan kalkana veya yasal süreler dolana kadar saklanır. Erişim kontrolü, şifreleme ve kayıt altına alma gibi makul teknik tedbirler uygulanır.',
        ],
      },
      {
        title: 'İletişim',
        paragraphs: ['Gizlilik soruları için: tellllbossss@gmail.com'],
      },
    ],
  },
  'cerez-politikasi': {
    intro:
      'TellBoss web sitesi, deneyimi iyileştirmek ve temel işlevleri sağlamak için çerezler kullanabilir.',
    sections: [
      {
        title: 'Çerez türleri',
        paragraphs: [
          'Zorunlu çerezler oturum ve güvenlik için gereklidir. Tercih çerezleri dil/ayarları hatırlar. Analitik çerezler (kullanılırsa) site kullanımını anlamamıza yardım eder.',
        ],
      },
      {
        title: 'Yönetim',
        paragraphs: [
          'Tarayıcı ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezler olmadan bazı işlevler çalışmayabilir.',
        ],
      },
    ],
  },
  'kullanim-sartlari': {
    intro:
      'TellBoss web sitesini ve hizmetlerini kullanarak aşağıdaki şartları kabul etmiş sayılırsınız. Hizmet şahıs işletmesi sıfatıyla sunulur.',
    sections: [
      {
        title: 'Hizmetin tanımı',
        paragraphs: [
          'TellBoss; küçük kafe ve oteller için QR menü, hesapsız sipariş ve misafir istek/şikayet yazılımı sunmayı hedefler. Platform ödeme/gateway sağlamaz. Özellikler plana göre değişebilir.',
        ],
      },
      {
        title: 'Hesap sorumluluğu',
        paragraphs: [
          'Başvuru ve panel erişim bilgilerinizin gizliliğinden siz sorumlusunuz. Yetkisiz kullanımı derhal bildirin. Yasadışı veya zararlı içerik yasaktır.'
        ],
      },
      {
        title: 'Sorumluluk sınırı',
        paragraphs: [
          'Hizmet “olduğu gibi” sunulur. Dolaylı zararlardan, veri kaybından veya iş kesintisinden doğan sorumluluk, yürürlükteki hukukun izin verdiği ölçüde sınırlıdır.',
        ],
      },
      {
        title: 'Değişiklikler',
        paragraphs: [
          'Şartları güncelleyebiliriz. Önemli değişikliklerde makul bildirim yapılır. Güncel metin bu sayfada yayımlanır.',
        ],
      },
    ],
  },
  'mesafeli-satis-sozlesmesi': {
    intro:
      'Ücretli planlar için mesafeli satış ilişkisi, sipariş/abonelik onayı sırasında ayrıca sunulan sözleşme ile kurulur. Bu sayfa genel çerçeveyi verir.',
    sections: [
      {
        title: 'Konu',
        paragraphs: [
          'Sözleşmenin konusu, TellBoss yazılımına abonelik veya pilot sonrası ücretli paket erişimidir.',
        ],
      },
      {
        title: 'Bedel ve ödeme',
        paragraphs: [
          'Bedel, seçilen planda belirtilir. Ödeme, onay anında veya fatura döneminde tahsil edilir. Vergiler ayrıca gösterilir.',
        ],
      },
      {
        title: 'İfa',
        paragraphs: [
          'Dijital hizmet, hesap aktivasyonuyla ifa edilmeye başlar. Bu nedenle cayma hakkının istisnaları uygulanabilir; ayrıntı sipariş anındaki metinde yer alır.',
        ],
      },
    ],
  },
  'teslimat-iade': {
    intro: 'TellBoss ağırlıklı olarak dijital hizmettir. Fiziksel ürün teslimatı yoktur.',
    sections: [
      {
        title: 'Teslimat',
        paragraphs: [
          'Hizmet, hesap erişiminin açılmasıyla teslim edilmiş sayılır. Kurulum desteği ayrıca planlanır.',
        ],
      },
      {
        title: 'İade / iptal',
        paragraphs: [
          'Pilot ücretsizdir. Ücretli planlarda iptal ve iade koşulları abonelik sözleşmesinde belirtilir. Kullanılmaya başlanan dijital hizmetlerde yasal istisnalar geçerli olabilir.',
        ],
      },
      {
        title: 'Destek',
        paragraphs: ['İade/iptal talepleri için: tellllbossss@gmail.com'],
      },
    ],
  },
}
