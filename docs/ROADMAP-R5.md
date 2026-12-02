# Tellboss 2.0 · R5 geliştirme yol haritası
## Otel ayarları, yöneticinin kendi kurulumunu yapması ve ilk müşteri demosu

**Plan tarihi** 2 Aralık 2026 · **Başlangıç durumu** PLANLANDI · **İlk iş** R5.Y1.A1
**Uygulama hedefi** `duayenalper/tellboss`, yerel `v2`. Alper’in aktardığı R4 kabulünde uygulama sürümü `73c58c5`, kapanış commit’i `cade6bb`. Bu plan mevcut R0–R4 haritasına eklenir. R3 pilot ve R4 ticari kabul kayıtları dış kanıt bekliyor.

### 1. Hangi sonucu teslim ediyoruz?

İşletmeci oteli açıp ilk yönetici davetini gönderir. Davetini kabul eden otel yöneticisi bundan sonra **yalnız web ekranlarından** bir oda ekler, ekip üyesini davet eder, havlu talebini ekibe bağlar, yönlendirmeyi önizler ve basılabilir QR kartını alır. Personel daveti kendi hesabıyla kabul eder. Misafir karttan talep açtığında görevli telefondaki kuyruğunda talebi bulur, üstlenir ve çözer. Misafir sonucu takip bağlantısından görür.

Yönetici yarıda çıkabilir, başka cihazdan geri dönebilir. Eksik ayarın hangi işi etkilediğini ve nereden düzeltileceğini görür. Fiyat, destek taahhüdü veya saklama kararı henüz verilmemişken sentetik kurulum ve müşteri demosu yürütülebilir. Gerçek kullanım izinleri, pilot ve satış kararı kendi sahiplerinde kalır.

**Müşteriye gösterilecek örnek.** Yönetici, önizlemede “Oda 304 · Havlu → Kat Hizmetleri · Bu kuyruğu görebilen 1 aktif görevli” sonucunu görür. Bu sayı oturumdaki anlık çevrimiçi kişi sayısını veya kişinin o sırada vardiyada olduğunu ifade etmez. Sıfır uygun üyelik varsa tanımlı, kullanılabilir resepsiyon yedeği gösterilir. O da yoksa ekran, kimin davet edilmesi veya hangi yönlendirmenin düzeltilmesi gerektiğini söyler. Sonucu görmek için hayalî bir misafir talebi oluşturulmaz.

### 2. Ürün ve yetki kararları

| Bilgi veya işlem | Kim yönetir? | İstenme anı ve boş değer davranışı |
|---|---|---|
| Görünen otel adı, ilk yönetici daveti | Tellboss işletmecisi başlatır, otel yöneticisi otel adını doğrular | Davette bulunan bilgi tekrar sorulmaz. Yönetici oturumunu açtığında doğru oteli görür. |
| Oda etiketi, kategori, birincil ekip, aktif alıcı ve resepsiyon yedeği | Otel yöneticisi | İlk gerçek talebe hazırlıkta en az bir oda ve sunulan kategori için erişilebilir kuyruk gerekir. Diğer odalar ve kullanılmayan kategoriler taslak kalabilir. |
| Resepsiyona ulaşma yönergesi, misafir dili | Otel yöneticisi | Kartı odaya koymadan önce otelin kendi yedek iletişim yolunu doğrula. Dil tercihi boşsa ürünün desteklediği mevcut varsayılanı kullan. |
| Personel üyeliği, rol, departman, vardiya muhatabı | Otel yöneticisi; günlük işlemlerde mevcut yetki matrisi | Davet bekleyen ve pasif personel alıcı sayılmaz. Bir oteldeki rol değişikliği diğer oteldeki üyeliğe taşınmaz. |
| Saat dilimi, vardiya, öncelik ve süre hedefi, beklemenin hesaba katılması | Otel yöneticisi | İlk talep için isteğe bağlıdır. Hedef yokken geçen süre gösterilebilir. Hedef ihlali veya zamanında çözüm oranı uydurulmaz. |
| Gecikme eşiği ve alıcısı, itiraz süresi, otomatik kapanış | Otel yöneticisi | Tam tanımlanan ve etkinleştirilen kademeler çalışır. İtiraz süresi kararlaştırılana kadar otomatik kapanış kapalıdır. |
| Otelin destek irtibatı, pilot alanı ve vardiyası | Yetkili otel temsilcisi | Destek veya pilot gerektiğinde girilir. Alanın kaydedilmesi, teslimat teyidi veya gerçek vardiya gözlemi üretmez. |
| Fiyat, dönem, ödeme ve destek koşulları | Tellboss işletmecisi tanımlar, yetkili otel temsilcisi sunulan teklifi kabul eder | Kabul edilen teklif sürümü korunur. Otel ödeme durumunu görebilir ve inceleme isteyebilir. Tahsilatı işletmeci teyit eder. |
| Veri teslimi, otel kapanışı, saklama ve silme | Otel yetkilisi talep eder; mevcut işletmeci ve teslim yetkileri uygulanır | Ayrı, izlenebilir işlemlerdir. Saklama süresi bilinmiyorsa tarih vaat edilmez. |
| Platform yedekleri, altyapı, yayın ve ilk ödeme kanıtı | Tellboss işletmecisi | Otelin erişebileceği bilgi onaylı hizmet koşulları ve kendi işlemleridir. Teknik sırlar ve diğer müşterilerin bilgileri açılmaz. |

Üyeliksiz misafir akışı korunur. Kuruluma misafir adı, kimlik numarası, rezervasyon listesi veya oda-konuk eşlemesi eklenmez. Logo yükleme, yeni dil çevirileri, yeni ödeme sağlayıcısı, yeni bildirim kanalı ve fiziksel cihaz uygulaması R5’in teslim hedefleri dışında tutulur. R5, otelin ayarlarına web erişimi kazandırır; işletmecinin mevcut komutları hizmet vermeye devam eder.

### 3. Yollar, sıra ve bağımlılıklar

| Sıra | Yol / adım | Teslim | Önkoşul |
|---:|---|---|---|
| 1 | R5.Y1.A1 · Ayarlar girişi ve yetkiler | Yetkili kişi, seçili otelin yönetim alanını bulur. | Yerel R4 teknik tabanı |
| 2 | R5.Y1.A2 · Kuruluma devam ve eksiklerin gösterimi | Yönetici kaydedilmiş işini ve sıradaki eylemi görür. | Y1.A1 |
| 3 | R5.Y2.A1 · Ekip, kategori ve alıcı | Talebi kimin görebileceği gerçek üyeliklerden anlaşılır. | Y1.A2 |
| 4 | R5.Y2.A2 · Oda, QR ve yönlendirme önizlemesi | İlk odanın kartı güvenle hazırlanır ve yeniden basılır. | Y2.A1 |
| 5 | R5.Y3.A1 · Vardiya ve süre politikası | Otel kendi işletim saatini ve hizmet hedefini seçer. | Y1.A2, Y2.A1 |
| 6 | R5.Y3.A2 · Gecikme, itiraz ve kapanış | Alıcısı ve koşulu tanımlanan kurallar devreye girer. | Y3.A1 |
| 7 | R5.Y4.A1 · Abonelik, teklif ve veri işlemleri | Yetkili temsilci onaylı koşulları görür ve mevcut işlemleri başlatır. | Y1.A1, R4 ticari ve ayrılış akışları |
| 8 | R5.Y4.A2 · Destek ve pilot hazırlığı | Otel kendi muhatabını ve pilot kapsamını yönetir; ekip demo yolunu bilir. | Y2.A2, Y3.A2, Y4.A1 |
| FINAL | R5-FINAL · Müşteri demosuna teknik hazırlık | Sekiz adım tek otel hikâyesinde doğrulanır. | Sekiz adım UYGULANDI |

Yolların isimleri sırasıyla **Y1 Yönetici girişi ve kurulum**, **Y2 İlk talebin doğru personele ulaşması**, **Y3 İsteğe bağlı işletim kuralları**, **Y4 Ticari işlemler, destek ve pilot**. Tablodaki sıra tek geliştirici içindir. Sekiz adımın tamamı planlandı. Y2 sonundaki ilk gösterim, ayrıca bir FINAL kapısı oluşturmaz.

### 4. Sekiz adım, 24 adreslenebilir görev

#### R5.Y1.A1 · Ayarlar girişi ve yetkiler

- **R5.Y1.A1.G1** — Güncel v2’de oturum, üyelik, aktif otel, mevcut ayar ekranları ve bunların API/işletmeci girişlerini eşleştir. Yönetici ana ekranından tek bir “Otel Ayarları” girişine ulaşsın. Mevcut uygun rotayı kullan veya ona bağlı bir giriş ekle.
- **R5.Y1.A1.G2** — Menü bölümlerini rol ve otel yetkilerine bağla. Aynı kural doğrudan ekran adresinde ve sunucudaki okuma/yazma işleminde de uygulansın. Otel değiştirildiğinde önceki otelin formu, sayacı veya kaydedilmemiş değişikliği yeni otele taşınmasın.
- **R5.Y1.A1.G3** — Kurulum özeti, Odalar ve QR, Ekip ve vardiyalar, Talep kuralları, Abonelik/veri/destek girişlerini mevcut işlevlere bağla. Yüklenme, hiç veri olmaması ve erişim hatası ayırt edilsin. Mobil ekranda birincil eylem ve klavye odağı görünür olsun.

**FINAL’da gözlem:** Aynı hesabın iki otelde farklı yetkileri vardır. Aktif otel değiştiğinde menü, görünen veri ve işlem yetkisi birlikte değişir. Mevcut derin bağlantılar çalışır.

#### R5.Y1.A2 · Kuruluma devam ve eksiklerin gösterimi

- **R5.Y1.A2.G1** — Daveti kabul eden yönetici mevcut otel ve üyeliğe ulaşsın. Var olan oteli, üyeliği veya daveti ikinci defa oluşturmasın. Geçersiz/eski davet mevcut kurtarma yoluna bağlansın.
- **R5.Y1.A2.G2** — Kurulum özetini oda, kategori, yönlendirme ve üyeliklerin güncel kayıtlarından hesapla. Her eksikte sonuç ve tek düzeltme yolu göster. Ayrı bir “tamamladım” kutusunu doğruluk kaynağı yapma.
- **R5.Y1.A2.G3** — Her kaydedilmiş adım tarayıcı kapanınca korunsun. İkinci sekme veya başka yetkili bir değişiklik yaptıysa ekran sonucu yenilesin, çakışan kayıt sessizce ezilmesin. Mevcut otelin eksik isteğe bağlı alanı tüm kurulumunu kilitlemesin.

**FINAL’da gözlem:** Yönetici yarım kalan kuruluma yeniden girişten sonra döner. Davet bekleyen görevli aktif olduğunda aynı özet yeni durumu gösterir.

#### R5.Y2.A1 · Ekip, kategori ve alıcı

- **R5.Y2.A1.G1** — Yönetici kendi otelinde departman ekleyebilsin, mevcut davet ve üyelik ekranlarından personel davet edebilsin, rol/departman atayabilsin. Davet bekliyor, aktif ve pasif durumları farklı gösterilsin.
- **R5.Y2.A1.G2** — Kategori, birincil departman ve resepsiyon yedeğini tek ilişki olarak anlaşılır kıl. Önizleme ve gerçek talep açma aynı yönlendirme ve kuyruk yetkisi kurallarını kullansın. Geçerli birincil alıcı yoksa yetkili resepsiyon yedeğiyle sonuca ulaş.
- **R5.Y2.A1.G3** — Hiçbir aktif yetkili alıcı yoksa yeni kategori/oda üzerinden talep kabulünü açmadan düzeltme sun. Etkin otelin son alıcısı ayrılırsa mevcut işlerin geçmişini ve takibini koru; yeni talebi yetim kuyruğa bırakmadan kullanılabilir resepsiyon yolunu göster. Yönetici yalnız kendi yetki kapsamındaki üyeleri yönetebilsin.

**FINAL’da gözlem:** Bekleyen davet alıcı sayısını artırmaz. Daveti kabul eden doğru personel işi görebilir. Birincil ve yedek yolların kaybı ayrı gözlenir.

#### R5.Y2.A2 · Oda, QR ve yönlendirme önizlemesi

- **R5.Y2.A2.G1** — Oda ekleme, önizlemeli liste aktarımı ve hatalı/mükerrer satırların düzeltilmesini mevcut kurulum altyapısıyla sun. Aynı aktarımı tekrarlamak aktif odayı veya QR’ını çoğaltmasın.
- **R5.Y2.A2.G2** — Otelin görünen adı, oda etiketi, desteklenen varsayılan misafir dili ve otelin verdiği resepsiyon yönergesi kart/konuk ekranında önizlenebilsin. Örnek oda ve kategori için gerçek hedef kuyruk ve uygun aktif alıcı sayısı gösterilsin. Önizleme talep, olay, ödeme veya bildirim oluşturmasın.
- **R5.Y2.A2.G3** — Mevcut kartı yazdırma/yeniden yazdırma birincil işlem olsun. Anahtar yenileme veya iptal ayrı yetki, etki açıklaması ve açık kullanıcı eylemi gerektirsin. Etiketi, dili ya da yönergeyi düzenlemek geçerli anahtarı değiştirmesin.

**FINAL’da gözlem:** Yönetici Oda 304’ü tekrar eklemeyi dener, kartı yeniden basar, aynı anahtar aynı otel ve odayı açar. Sentetik tarayıcı okuması R3’ün fiziksel kart kanıtını üretmez.

#### R5.Y3.A1 · Vardiya ve süre politikası

- **R5.Y3.A1.G1** — Saat dilimini, vardiya saatlerini, devir muhatabını ve mevcut yetkilerle kimin devredebileceğini göster. Gece yarısını geçen vardiya otelin yerel saatinde anlaşılır olsun.
- **R5.Y3.A1.G2** — Kategori/öncelik bazında ilk üstlenme ve çözüm hedeflerini, beklemedeki sürenin nasıl sayıldığını mevcut süre politikasıyla düzenlet. Örnek dakikalar otelin onaylanmış sözü olarak kaydedilmesin.
- **R5.Y3.A1.G3** — Kaydetmeden önce kuralın sonucunu örnek üzerinde göster. Değişikliğin yürürlüğe girişini belirt. Eski taleplerin kayıtlı hedefleri, ilk üstlenme anı ve olay geçmişi korunmalı. Hedefi tanımsız işte geçen süre gösterilebilir, ihlal veya hedef başarı yüzdesi üretilmez.

**FINAL’da gözlem:** Aynı otelde hedef öncesi, hedefli ve politika değişimi sonrası talepler kendi geçerli koşullarıyla okunur. Diğer otelin süreleri değişmez.

#### R5.Y3.A2 · Gecikme, itiraz ve kapanış

- **R5.Y3.A2.G1** — Gecikme kademesini eşik ve yetkili alıcısıyla birlikte tanımla. Eksik ikinci kademe gönderim üretmesin. Sistemin teslimat kaydı, alıcının gerçekten aldığına dair saha teyidinden ayırt edilsin.
- **R5.Y3.A2.G2** — İtiraz süresini ve otomatik kapanışı birlikte yönet. Süre onaysızsa otomatik kapanış kapalı kalsın. Otel ayarının çözülmüş/açık talepler ve misafir takip ekranındaki etkisi kaydetmeden anlaşılabilsin.
- **R5.Y3.A2.G3** — Var olan zaman ve bildirim işleyicilerini kullan. Tekrarlanan kaydetme/çalıştırma mükerrer uyarı, kapanış veya itiraz olayı üretmesin. Etkin/kapatılmış kural ve yürürlük bilgisi personel ile yönetici görünümünde tutarlı olsun.

**FINAL’da gözlem:** Tam tanımlı kademe bir kez işler. Kapalı kural sessiz kalır. Yeni politika eski çözümleri geriye dönük kapatmaz.

#### R5.Y4.A1 · Abonelik, teklif ve veri işlemleri

- **R5.Y4.A1.G1** — Otel yetkilisi kabul edebileceği teklifin sürümünü, kapsamını, bedelini, dönemini ve onaylı destek koşullarını görebilsin. Mevcut kabul akışını kullan. Değişen koşul yeni teklif sürümüne ait olsun.
- **R5.Y4.A1.G2** — Otelin hizmet hakkı, ödemesi, iptal/inceleme işlemleri ve işletmeci teyidi mevcut yetkilerle gösterilsin. Yetkili bir otel kullanıcısı kendi fiyatını değiştiremesin ve kendi tahsilatını onaylayamasın. Test fiyatları ticari varsayılan olmasın.
- **R5.Y4.A1.G3** — Yönetici devri, veri teslimi ve otel kapanışı için mevcut yetkili işleme götür. Kapsamı, alıcıyı, tarihi ve sonucu ilgili işlemde tut. Otelin iletişim bilgisini değiştirmek teslim, silme veya hizmet sonlandırma başlatmasın.

**FINAL’da gözlem:** Kabulden sonra hazırlanan yeni teklif eski kabulü değiştirmez. Teklif, ödeme ve hizmet hakkı ayrı kalır. Veri çıktısı yalnız seçili otele aittir.

#### R5.Y4.A2 · Destek ve pilot hazırlığı

- **R5.Y4.A2.G1** — Otelin irtibat kişisi ile Tellboss’un destek kanalı, saatleri ve taahhüdünü ayrı başlıklarla sun. Destek ekranına, ilgili otel ve kayıt bağlamıyla geç. Onay bekleyen koşul müşteriye taahhüt gibi sunulmasın.
- **R5.Y4.A2.G2** — Yetkili otel temsilcisi pilot kapsamını (kat/odalar, vardiya, tarih, muhatap) kaydedip onaylayabilsin. Onayı temsilci, kapsam sürümü ve zamanıyla ilişkilendir. Değişen kapsam için önceki onayı koru ve yeniden teyit gereğini göster. İçeride bir aşama rozeti değişince fiziksel QR, gerçek uyarı teslimi, gerçek vardiya veya ödeme doğrulanmış sayılmasın.
- **R5.Y4.A2.G3** — İlk davetten çözüm takibine giden müşteri demosunu mevcut sentetik prova ve normal ekranlar üzerinden erişilebilir kıl. Gösterimde hangi adımları işletmecinin, yöneticinin, personelin ve misafirin yaptığı belli olsun. Yalnız eksikse mevcut pilot yönergesine kısa başlatma ve tekrar gösterim notu ekle.

**FINAL’da gözlem:** Yönetici otel irtibatını değiştirir, desteğe ulaşır, örnek pilot kapsamını onaylar. Gerçek sürüm yayın tarihi, ilk tahsilat ve R3/R4 kararları bundan etkilenmez.

### 5. Önceki 32 işletme kararının R5’teki karşılığı

Bu tablo, hangi bilgiyi otelden isteyeceğimizi belirler. İşletmeciye ait her karar için yeni bir web formu açılması gerekmez.

| 1–32 listesindeki maddeler | Kararın sahibi | R5'te görünür sonuç | Görev adresi |
|---|---|---|---|
| 1–3 · Müşteri, hizmet ve kurulum kapsamı | Tellboss tanımlar, otel sunulan kapsamı seçer/onaylar | Teklif kapsamı ve kuruluma dahil işler | R5.Y4.A1.G1 |
| 4–9 · Bedeller, para birimi, birim, dönem, geçerlilik | Tellboss sunar, otelin yetkilisi sürümü kabul eder | Sürüm bazlı tutar, tarih ve kabul | R5.Y4.A1.G1 |
| 10 · Otel başına maliyet | Tellboss | Otel ekranında maliyet bilgisi veya zorunlu giriş alanı bulunmaz | R5.Y1.A1.G2 |
| 11–16 · Tahsilat, ek süre, askıya alma, eksik ödeme, iade ve iptal | Tellboss politikası, otelin istek ve durum takibi | Kabul edilmiş koşullarla sınırlı işlem ve görünürlük | R5.Y4.A1.G2 |
| 17–21 · Destek kanalı, saat, sorumlu, öncelik ve yanıt | Tellboss kendi taahhüdünü, otel kendi irtibatını yönetir | Destek bilgisi ve kayıt açma | R5.Y4.A2.G1 |
| 22–24 · Erişim, saklama, teslim ve silme | Otel kendi üyeliklerini yönetir; temsilci ve işletmeci mevcut teslim/kapanış yetkilerini uygular | Personel yetkileri ve ayrı talep/teslim işlemleri | R5.Y2.A1.G1, R5.Y4.A1.G3 |
| 25–31 · Yedekler, kurtarma hedefleri, işletim, altyapı, uyarı ve yayın | Tellboss | Yalnız onaylı müşteri taahhüdü görünür; işletim R3/R4 süreçlerinde kalır | R5.Y1.A1.G2, R5.Y4.A2.G1 |
| 32 · Genel satış | Tellboss; otel kendi pilotu hakkında karar verir | Pilot kapsam onayı izlenir; satış kararı R4 kaydında kalır | R5.Y4.A2.G2 |

### 6. FAST çalışma disiplini ve proje hafızası

1. İlk uygulama oturumunda yerel `v2` geçmişini ve R4 işlevlerini kontrol et. Daha yeni uyumlu commit varsa onu kullan. Eski uzaktaki dalı güncel yerel işin üzerine getirme. Kaynaklar başka bir checkout’ta ise var olan çalışma ağacını koru.
2. Bu planı güncel ürün reposunda `docs/ROADMAP-R5.md` olarak kullan. `ROADMAP.md`ye sekiz satırı, bir FINAL satırını ve bu belgeye bağlantıyı ekle. Ana plandan da tek referans ver. Tek durum kaynağı `ROADMAP.md` olsun. Ürün sözleşmesi değiştiğinde yalnız ilgili belgeyi güncelle.
3. Her FAST adımı için üç görev birlikte uygulanır. Mevcut ekran, servis, erişim politikası ve doğrulayıcı önce incelenir; çalışan parçalar yeniden kullanılır. Yeni veri alanı gerekiyorsa eski otellerle uyumlu, mevcut veriyi koruyan geçiş seçilir.
4. FAST’ta yalnız değişen pakete uygun tip/derleme, değişen API için sözleşme, değişen şema için Prisma/migration kontrolü ve Git farkı çalıştırılır. Bir teknik kontrol bozulduysa aynı adımda düzeltilir. Her adıma geniş tarayıcı veya regresyon turu eklenmez.
5. Bir adım için bir anlamlı commit, ROADMAP’te UYGULANDI işareti ve en fazla beş satır sonuç yeterlidir. DOĞRULANDI kararı FINAL’daki davranış kanıtından sonra verilir. Kapanış raporu tek dosyadır: `docs/results/R5-FINAL.md`.

### 7. R5-FINAL · Tek kabul oturumu

**Ortam:** İzole staging, gerçek PostgreSQL, sentetik Otel A ve yeni Otel B. Normal tarayıcı girişleri ve personelin kullanacağı dar ekranı kullan. Başlangıçta işletmeci yalnız ilk yönetici davetini hazırlar. Yönetici adımlarında SQL, işletmeci CLI’si, tarayıcı konsolu veya önceden tamamlanmış B oteli üzerinden kestirme kullanma. Otel A’nın kontrol amaçlı mevcut bir QR’ını ve talebini başta kaydet.

| Senaryo ve kapsam | Kayda geçecek gözlem |
|---|---|
| 1. İlk davet ve yarım kalan kurulum · Y1 | Yönetici taslağı açar, bir bilgi kaydeder, çıkar ve başka oturumdan döner. Hangi otelde olduğu ve sıradaki eylem görünür. Bekleyen davet aktif üye sayılmaz. İki otelde farklı rolü olan hesap doğru veriye ve eylemlere erişir. |
| 2. Odadan çözüme · Y2 + R1/R2 çekirdek akışı | İlk kategori ve ekip ayarlanır, görevli daveti kabul eder. Yönetici 304’ü ekler, yönlendirmeyi önizler, kartı basılabilir alır ve yeniden yazdırır. Önizleme talep oluşturmaz. QR ile açılan tek havlu talebi öngörülen kuyrukta görülür, görevli telefona uygun ekranda üstlenir ve çözer. Misafir sonucu görür. |
| 3. Eksik yapı ve kurtarma · Y1/Y2 | Birincil hedef kullanılamıyorsa resepsiyon yedeği doğru gösterilir. Her iki rota da kullanılamıyorsa düzeltme yolu ve misafire sunulan yedek iletişim anlaşılır. Eksik ayar yüzünden diğer odalar ve oteller kapanmaz. Tekrarlı aktarım ve kart basımı kayıt çoğaltmaz. |
| 4. İsteğe bağlı kurallar · Y3 | Boş hedeflerle temel akış tamamlanır. Saat dilimi/örnek gece vardiyası, hedef, bekleme, gecikme alıcısı ve itiraz süresi ardından tanımlanır. Aynı işleyicinin tekrarı tek sonuç verir. Önceki işin tarihi/uyarısı ile sonraki işin yürürlük koşulları ayırt edilir. |
| 5. Ticari ve saha sınırı · Y4 | Otel, teklif sürümünü ve hizmet durumunu görür. Fiyat değiştirme ve tahsilat teyidi işletmecide kalır. Destek kaydı ve veri talebi doğru otel kapsamındadır. Pilot kapsam onayı kaydedilir; gerçek saha, yayın ve ödeme kanıtları kendi durumlarını korur. |
| 6. Müşteriye gösterim · Tüm yollar | Yönetici masaüstü ve dar ekranda menüyü bulur. Misafir ve personel adımlarında ana eylem görünür; hata ve yeniden deneme anlaşılır. Sonunda Otel A’nın QR’ını, mevcut talep geçmişini ve oteller arası erişim sınırını karşılaştır. Türkçe metinleri ve etkin İngilizce misafir yolunu kısa kontrol et. |

**Kapanış kararı.** Altı senaryoyu sürüm, ortam ve kısa gözlemle tek sonuç kaydına bağla. Doğrulanan sekiz adımı işaretle. Kapsam içi hata varsa sahibi olan G görevinde düzelt, yalnız etkilenen yolu yeniden sına. Kalan teknik engel varsa DÜZELT ve yeniden başlama adresini yaz. Temel akış başarılıysa R5-FINAL için GEÇ ve “sentetik müşteri demosuna hazır” kaydı ver. Gerçek cihaz, otel kapsam onayı, gerçek uyarı alıcısı, gerçek vardiya ve müdür kararı R3’e; ticari onay, gerçek yayın ve ilk ödeme R4’e aittir. R5 sonucu bu kararları otomatik değiştirmez.

### 8. Codex uygulama promptları

**İlk oturum için doğrudan gönderilecek prompt** — Bu dosyayı güncel yerel Tellboss reposunun açık olduğu Codex oturumuna ekle.

```text
Tellboss 2.0 / R5 / R5.Y1.A1 — FAST. Türkçe çalış ve doğrudan uygula.
Repo duayenalper/tellboss, yerel dal v2. Bildirilen son R4 kapanışı cade6bb.
Güncel HEAD'i, çalışma ağacını, AGENTS.md'yi ve R4-FINAL kaydını kontrol et.
Ekteki R5 yol haritasını docs/ROADMAP-R5.md olarak proje hafızasına al.
ROADMAP.md'ye sekiz adımı ve R5-FINAL satırını ekle. Ana plandan referans ver.
Bu oturumda yalnız R5.Y1.A1.G1, R5.Y1.A1.G2 ve R5.Y1.A1.G3'ü uygula.
Mevcut web girişlerini ve sunucu yetkilerini kullan. Yönetici kendi otelinin
ayarlarını ana ekrandan bulabilsin, otel veya rol değişiminde doğru kapsamı görsün.
Mevcut ekran adreslerini ve kullanıcı verilerini koru. R3/R4 dış kanıtlarını açık tut.
Yalnız etkilenen FAST kontrollerini çalıştır. Bir anlamlı commit oluştur.
En çok beş satırda sonucu, kontrolü, gerçek commit'i ve sıradaki adımı bildir.
```

**Sonraki FAST oturumları.** Aşağıdaki ortak metinle ilgili satırın alıntısını birlikte gönder. Dosyadaki o adımın üç G görevi ve kabul ölçütü bağlayıcı kapsamdır.

```text
Tellboss 2.0 — FAST. Yerel duayenalper/tellboss:v2 üzerinde güncel HEAD'i,
AGENTS.md'yi, ROADMAP.md'deki önkoşulu ve docs/ROADMAP-R5.md'deki seçili adımı
oku. Aşağıdaki üç görevi uygulamaya başla. İlk normal kullanıcı girişinden
sonuca kadar bağla. Değişen yüzeye uygun FAST kontrolünü çalıştır.
Mevcut otelleri koru. Bir commit ve bir durum satırı bırak; en çok beş satırla bitir.
```

| Oturum | Ortak metne eklenecek görev |
|---|---|
| 2 | R5.Y1.A2.G1, R5.Y1.A2.G2 ve R5.Y1.A2.G3’ü uygula. Davetle açılan otelde kurulum özeti, eksik eylemi ve daha sonra devamı tamamla. |
| 3 | R5.Y2.A1.G1, R5.Y2.A1.G2 ve R5.Y2.A1.G3’ü uygula. Departman, üyelik, kategori ve resepsiyon yollarında talebi görebilen aktif alıcıyı hesapla. |
| 4 | R5.Y2.A2.G1, R5.Y2.A2.G2 ve R5.Y2.A2.G3’ü uygula. Oda aktarımı, etkisiz önizleme, QR basma ve yeniden basmayı birleştir. |
| 5 | R5.Y3.A1.G1, R5.Y3.A1.G2 ve R5.Y3.A1.G3’ü uygula. Vardiya, saat dilimi, hedef ve bekleme kurallarını otel kapsamına bağla. |
| 6 | R5.Y3.A2.G1, R5.Y3.A2.G2 ve R5.Y3.A2.G3’ü uygula. Gecikme, itiraz ve otomatik kapanışın hangi koşullarda işleyeceğini görünür yap. |
| 7 | R5.Y4.A1.G1, R5.Y4.A1.G2 ve R5.Y4.A1.G3’ü uygula. Teklif, dönem, veri teslimi ve kapanış için doğru kişinin mevcut işlemlere erişmesini sağla. |
| 8 | R5.Y4.A2.G1, R5.Y4.A2.G2 ve R5.Y4.A2.G3’ü uygula. Destek muhataplarını, sürümlü pilot kapsamını ve sentetik müşteri gösterimini tamamla. |

**FINAL oturumu** — Sekiz adım uygulandıktan sonra bir kez çalıştır.

```text
Tellboss 2.0 — R5-FINAL. Yerel v2'de sekiz adımı ve doğrulanacak commit'i bul.
docs/ROADMAP-R5.md bölüm 7'deki altı kabul senaryosunu normal kullanıcı
ekranlarından, izole staging ve gerçek PostgreSQL ile yürüt. Günlük veriyi koru.
Kapsam içi bulguyu G adresine bağla, düzelt ve etkilenen yolu tekrar doğrula.
Tek sonucu docs/results/R5-FINAL.md'ye yaz. ROADMAP.md'de yalnız doğrulanan
adımları işaretle. R5 teknik kararını, açık işleri ve commit'i bildir.
R3 saha ve R4 ticari kararlarını kendi kanıtlarına bırak.
```

**Müşteri görüşmesine götürülecek çıktı:** Çalıştırılabilir ve tekrar gösterilebilir sentetik demo, bu demonun sınandığı commit, varsa müşterinin işini etkileyen açık konu ve gerçek pilot için otelden istenecek az sayıda bilgi. Üretim yayını kararı ayrıca verilir.
