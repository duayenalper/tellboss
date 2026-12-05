# Ürün kapsamı ve otel işleyişi

Tellboss, misafir talebinin açıldığı andan sonuçlandırılmasına kadar hangi bölümde ve kimin sorumluluğunda olduğunu gösterir. İlk müşteri varsayımı, resepsiyon ile en az iki operasyon departmanının ayrı çalıştığı bağımsız bir oteldir. Vardiyada kaybolan taleplerin sıklığı, satın alma gerekçesi ve pilotun hedef değerleri sahada teyit edilecektir.

## Kullanıcıların beklediği sonuç

| Kullanıcı | Yaptığı iş | Görünen sonuç |
|---|---|---|
| Misafir | Odasının QR kartından üyeliksiz talep açar. | Kendisine verilen bağlantıda o talebin güncel durumunu ve misafire yazılmış açıklamayı görür. |
| Departman personeli | Kendi otel ve bölüm kuyruğundaki işi üstlenip sonucu kaydeder. | Güncel sahip ve vardiyadaki sıradaki iş bellidir. |
| Resepsiyon | Telefon veya yüz yüze gelen isteği oda adına girer. Kategorisi yönlendirilemeyen talepleri karşılar. | Misafirin geliş kanalı ile talebin sahibi aynı kayıt üzerinde izlenebilir. |
| Vardiya sorumlusu | İşi devreder, yeniden yönlendirir veya gecikmeye müdahale eder. | Yeni vardiyaya sorumlusu belirli açık işler kalır. |
| Otel yöneticisi | Kendi otelinin kullanıcılarını, odalarını, kurallarını ve raporlarını yönetir. | Kuyrukta bekleyen, geciken ve devredilen işleri aynı dönem ve otel kapsamında görebilir. |
| Tellboss işletmecisi | Müşteri kurulumu, hizmet hakkı, destek ve kapanış işlemlerini yürütür. | Yetkili işlem, kapsamı ve sonucu izlenebilir. |

## İlk sürüm sözleşmesi — R0.Y1.A2

Dayanak: [ilk otel pilot ihtiyaç kaydı](pilot/ilk-otel.md). Aşağıdaki kurallar hedef ürün davranışıdır; gerçek otel işleyişi henüz teyit edilmemiştir. Kalıcı kayıtlar için [veri modeli](DATA-MODEL.md), erişim için [güvenlik sözleşmesi](SECURITY.md) geçerlidir.

### G1 · Kategoriler, alanlar, diller ve yetkiler

| Kategori (TR / EN) | Birincil hedef departman | Pilot açılış kanalı |
|---|---|---|
| Havlu isteği / Towel request | Kat hizmetleri | R1: oda QR'ı |
| Klima arızası / Air conditioning issue | Teknik servis | R2: resepsiyon (telefon veya yüz yüze); R1'de QR formundan da seçilebilir |
| Diğer / Other | Resepsiyon | QR veya R2'de resepsiyon |

Kategoriler ve departman eşleşmeleri otel bazında yönetilir. Aktif birincil departman bulunmazsa talep aynı otelin aktif, kimliğiyle belirlenmiş resepsiyon yedeğine düşer; geçerli yedek yoksa yeni talep yönlendirilemez ve yönetici ayarı düzeltir; R2'de yetkili vardiya sorumlusu gerekçeyle yeniden yönlendirir. Pasif kategori yeni formda seçilemez, geçmiş kayıtlar korunur. Oda bağlamı doğrulanamazsa yeni talep açılmaz; resepsiyon yolu gösterilir.

**Talep alanları.** P = yetkili personel (aşağıdaki otel/departman kapsamına göre); M = misafir, yalnız kendi formunda veya geçerli tek-talep takip bağlantısında belirtilen alanlar. Tellboss işletmecisine rutin müşteri içeriği erişimi verilmez.

| Alan | Amaç | Sağlayan | Zorunlu aşama | Görünürlük |
|---|---|---|---|---|
| Talep kimliği | Tekil kayıt ve olay bağı | Sistem | Açılış | P; M'ye yalnız kendi takip bağlantısı (iç kimlik değil) |
| Otel ve oda bağlamı | Doğru odaya hizmet, otel ayrımı | Aktif QR'dan sistem; R2'de resepsiyonun yetkili oda seçimi | Açılış | P; M sadece QR formunda doğrulanmış otel/oda |
| Kategori | İstek türü ve yönlendirme | Misafir veya R2 resepsiyon | Açılış | P; M formda kendi seçimi |
| Talep açıklaması | İsteğin ayrıntısı (en fazla 500 karakter) | Misafir veya resepsiyon | İsteğe bağlı | P; M formda kendi girişi |
| Kanal ve açan aktör | QR/telefon/yüz yüze ayrımı, kayıt kaynağı | Sistem; resepsiyon kanal seçer | Açılış | P |
| Dil | Form ve takip metinlerinin dili | Misafir seçimi; resepsiyon biliniyorsa kaydeder, aksi halde otel varsayılanı | Açılış (varsayılan kabul edilir) | P; M dil seçimi |
| Hedef kuyruk | İşin ulaşacağı bölüm | Sistem eşleşmesi; R2 yetkili yönlendirme | Açılış ve yönlendirme | P |
| Güncel sorumlu | Tek iş sahibi | Üstlenen görevli; R2 vardiya sorumlusu atar | İŞLEMDE ve BEKLEMEDE; AÇIK iken boş | P |
| Durum ve son güncelleme | İşin ilerleyişi | Sistem, yetkili eylemden | Açılış ve her geçiş | P; M yalnız güncel durum ve misafire açık son güncelleme |
| Açılış, ilk üstlenme, çözüm, kapanış zamanları ve olay geçmişi | Süre hesabı ve izlenebilirlik | Sistem | İlgili olay gerçekleştiğinde | P; M yalnız misafire açık son güncelleme zamanı |
| İç not | Operasyon ayrıntısı (R1 çözümünde en fazla 1000 karakter) | Yetkili personel | İsteğe bağlı; çözüm metninden ayrı | P; M hiçbir zaman görmez |
| Bekleme/devir/yönlendirme gerekçesi, devam zamanı | R2'de takip ve sorumluluğun sürekliliği | Sorumlu veya vardiya sorumlusu | İlgili R2 eyleminde gerekçe; devam zamanı gerekiyorsa | P |
| Misafire açık çözüm metni | Teslim veya çözümü anlatmak (en fazla 1000 karakter) | Güncel sorumlu | Çözüldü eyleminde zorunlu | P ve M (takip) |
| Misafir itirazı | Çözümün neden yeterli olmadığını belirtmek | Misafir; R2 | İtirazda gerekçe | P; M'ye kendi itirazının alındığı bilgisi |
| Takip anahtarı | Tek talebe süreli erişim | Sistem | Açılış | M'ye bağlantı; P'ye yalnız yetkili paylaşım işlemi, liste ve olaylarda anahtar yok |

**Talep açılışı (R1.Y3.A1).** Oda QR bağlamı ile aynı otelin aktif kategorileri getirilir; kategori adları yönetici tarafından tanımlandığı biçimde gösterilir, form metinleri TR/EN sunulur. Gönderim niyeti için istemci rastgele anahtar üretir. Belirsiz bağlantı hatasında aynı ekranda kategori, dil ve not korunur ve aynı anahtar yeniden kullanılır; başarıdan sonra bilinçli yeni talep yeni anahtar alır. Sunucu aktif QR'ı ve odayı her gönderimde yeniden doğrular. Aynı oda/anahtar ve aynı açılış içeriği önceki onayı döndürür, farklı içerik hata verir. Geçerli kategori/hedef yoksa başarı gösterilmez; resepsiyon yolu sunulur. Kalıcı talep ve açılış olayı birlikte oluşur. Onay iç kimlik, geçmiş veya personel taşımaz; R1.Y3.A2 ile yalnız geçerli tek-talep takip bağlantısı eklenir.

**Yetki matrisi.** Açma, görme, üstlenme, yönlendirme, çözme ve yönetme yetkileri ayrı denetlenir. “—” yetki verilmediğini ifade eder. Personel için aktif otel üyeliği ve bölüm yetkisi her işlemde doğrulanır; başka otelin kaydı hiçbir rolün olağan erişiminde bulunmaz. Üstlenme yalnız sahipsiz AÇIK işte, çözme yalnız güncel sorumluda mümkündür.

| Rol / kapsam | Açma | Görme | Üstlenme | Yönlendirme | Çözme | Yönetme |
|---|---|---|---|---|---|---|
| Misafir / geçerli oda QR'ı ve tek talep | QR ile üyeliksiz (R1) | Sadece kendi geçerli takip bağlantısı | — | — | — | R2: kendi talebinde onay/itiraz |
| Departman personeli / kendi oteli ve yetkili bölümü | — | Bölüm kuyruğu ve geçmişi | Bölümde sahipsiz işi | — | Kendi üstlendiği işi | R2: kendi işini bekletme/sürdürme |
| Resepsiyon / kendi oteli | R2: oda adına telefon/yüz yüze | Otel talepleri ve güncel sahip | Resepsiyon kuyruğunda sahipsiz işi | — (vardiya sorumlusuna iletir) | Kendi üstlendiği resepsiyon işi | — |
| Vardiya sorumlusu / kendi oteli | — | Otel operasyon kuyruğu ve geçmişi | — | R2: otel içinde yeniden yönlendirme, devir ve yeniden atama | — | R2: açık işlerin devrini ve gecikmeleri yönetir |
| Otel yöneticisi / kendi oteli | — | Otel talepleri, geçmiş ve raporlar | — | — | — | Oda, kategori, departman, QR, üyelik ve otel kuralları; R2 raporları |
| Tellboss işletmecisi / hizmet yönetimi | — | Hizmet ve kurulum bilgisi; müşteri içeriği yalnız yetkili destek kapsamıyla | — | — | — | Müşteri kurulumu, hizmet hakkı, destek ve kapanış (R4) |

Operasyon eylemleri yönetici veya destek rolüne kendiliğinden verilmez. Vardiya sorumlusu ve yönetici aynı zamanda işi yürütecekse ilgili personel yetkisi ayrıca tanımlanmalıdır. Üyelik iptalinde erişim kaldırılır ve açık iş yetkili vardiya sorumlusu tarafından yeniden atanır; sahiplik geçmişi korunur. Müşteri içeriği gerektiren destek erişimi süreli, kapsamı belirli ve kayıtlıdır.

**TR/EN misafir metinleri.** R1'de dil seçimi, otel/oda form bağlamı, kategori etiketleri, isteğe bağlı açıklama alanı, gönderme/gönderiliyor/onay, takip bağlantısını saklama, durum ve son güncelleme etiketleri, zorunlu alan hatası, bağlantı kesintisi/yeniden deneme, geçersiz QR veya süresi dolmuş/iptal edilmiş takip bağlantısı ve resepsiyona başvuru metinleri iki dilde sunulur. R2 bekleme, onay, itiraz, yeniden açılma ve kapanış metinlerini tamamlar. Durum etiketleri: AÇIK / Open, İŞLEMDE / In progress, ÇÖZÜLDÜ / Resolved; R2 BEKLEMEDE / Waiting, KAPALI / Closed. Sistem hata kodları dile bağımsız, ekrandaki açıklamalar çevrilebilir olmalıdır. Personelin yazdığı serbest çözüm metni otomatik çevrilmiş sayılmaz; mümkünse misafir dilinde yazılır. Dil değişimi talep kimliğini veya durumunu değiştirmez.

### G2 · Talep yaşam döngüsü

R1 çekirdeği **AÇIK → İŞLEMDE → ÇÖZÜLDÜ**. R2 istisnaları aşağıdaki tabloya ekler. AÇIK sahipsiz kuyruğu, İŞLEMDE tek sahipli işi, BEKLEMEDE yine tek sahipli fakat devamı bekleyen işi ifade eder.

| Başlangıç durumu | Eylem | Yetkili aktör veya sistem kuralı | Yeni durum | Sorumlu | Misafire görünen sonuç |
|---|---|---|---|---|---|
| Yok | R1 talep aç | Misafir geçerli QR; R2 resepsiyon yetkili oda adına | AÇIK | Yok, hedef kuyruk belli | Talep alındı; QR açılışında bağlantı doğrudan, resepsiyon açılışında görevli misafire ayrı bağlantıyı iletir |
| AÇIK | R1 üstlen | Hedef bölümün yetkili personeli (resepsiyon kuyruğunda resepsiyon); sistem tek sahip kaydeder | İŞLEMDE | İlk üstlenen | İşlemde |
| İŞLEMDE | R1 çöz | Güncel sorumlu, misafire açık sonuç girer | ÇÖZÜLDÜ | Son çözen görevli kayıtlı | Çözüldü ve teslim/çözüm açıklaması |
| İŞLEMDE | R2 beklet | Güncel sorumlu gerekçe ve gerekirse devam zamanı girer | BEKLEMEDE | Mevcut sahip korunur | Beklemede ve misafire açık bekleme açıklaması; iç gerekçe gizli |
| BEKLEMEDE | R2 sürdür | Güncel sorumlu | İŞLEMDE | Mevcut sahip | İşlemde |
| AÇIK / İŞLEMDE / BEKLEMEDE | R2 yanlış departmanı düzelt | Vardiya sorumlusu, gerekçe ve aynı otelde aktif yeni kuyruk belirler | AÇIK (uygun mevcut sahip kalabiliyorsa mevcut İŞLEMDE/BEKLEMEDE durumu) | Uygun olmayan önceki sahip bırakılır; yeni kuyruk üstlenir | Talep yeniden sırada; personel bilgisi yok |
| İŞLEMDE / BEKLEMEDE | R2 vardiya devri / yeniden atama | Vardiya sorumlusu, aynı bölümde aktif yetkili yeni görevliyi belirler | Aynı durum | Tek yeni sorumlu; eski sahip geçmişte | Durum korunur; sahip değişikliği iç bilgidir |
| AÇIK | R2 vardiya sonunda henüz sahipsiz işi ata | Vardiya sorumlusu, hedef bölümden aktif görevliye atar | İŞLEMDE | Yeni görevli, ilk üstlenme zamanı oluşur | İşlemde |
| ÇÖZÜLDÜ | R2 onayla veya süre sonunda kapat | Geçerli takip bağlantısındaki misafir onayı veya ayarlanmış süre sonunda sistem | KAPALI | Son çözen geçmişte; aktif iş yok | Kapalı ve çözüm açıklaması |
| ÇÖZÜLDÜ | R2 itiraz et ve yeniden aç | Geçerli takip bağlantısındaki misafir, itiraz penceresi içinde; sistem itirazı kaydeder | AÇIK | Sahipsiz, aynı hedef kuyruk yeniden üstlenir | İtiraz alındı, yeniden açık |
| ÇÖZÜLDÜ / KAPALI (pencere dışında) | R2 yeni bağlı kayıt aç | Geçerli takip bağlantısında açık misafir eylemi; geçersiz bağlantıda resepsiyon | Eski kayıt değişmez; yeni kayıt AÇIK | Yeni kayıtta sahipsiz, hedef kuyruk belli | Yeni talep ve ayrı takip bağlantısı |

Devir veya yönlendirme yeni talep üretmez: kimlik, ilk açılış ve varsa ilk üstlenme zamanı korunur. İlk üstlenme, çözüm, tekrar çözüm ve kapanış olayları ayrı kaydedilir; önceki çözüm geçmişten silinmez. Durum ve olay tek işlemde yazılır; yinelenen gönderim aynı talebi döndürür, eşzamanlı üstlenmede tek sahip olur. Geçersiz geçiş reddedilir ve yetkili ekrana güncel durum döner. Bekleme ve yeniden açılmada hizmet saati politikası R2.Y2.A1'de ele alınır.

**R2 hedef politikası.** Kategori Normal/Yüksek teknik önceliklerinden birine bağlanır; her öncelik için ilk üstlenme ve çözüm hedefi bağımsız/isteğe bağlı, bekleme hariç tutma seçimi ayrı. Yeni talep seçili politikayı sabitler; mevcut taleplere hedef atanmaz. İlk üstlenme bir kez durur; çözüm sayacı çalışma aralıklarını biriktirir, misafir yanıtı beklenen çözüm arası süreyi saymaz. Tam hedef eşitliği hedef içindedir. Saat dilimi otel ayarıdır; UTC teknik varsayılan. Saha süreleri ve bekleme politikası otelin kararına bağlıdır.

**R2 teslim ve gecikme.** İlk kanal uygulama içi personel kutusudur. Kalıcı kutu satırı teslimdir, okunma ayrı; ilk hedefi aşan iş aktif vardiya sorumlusuna gider. Otelin belirlediği ikinci kademe ek sayılan süre yeni taleplerde sabitlenir; ayar yoksa yönetici yükseltmesi kapalıdır. R5 ile yeni talepler için her kademe etkin yetkili alıcıyla birlikte sabitlenir; eksik kademe gönderim üretmez. Eski talepler rol bazlı koşullarını korur. Saha eşikleri, vardiya muhatapları ve sonraki teslim kanalları teyit bekler.

**R2 kapanış ayarı.** Otel yöneticisinin belirlediği itiraz penceresi yeni çözümlerde son tarih olarak sabitlenir. R5 ile otomatik kapanış açıkça seçilebilir; önceki çözümlerin kayıtlı koşulu korunur. Süre var ancak otomatik kapanış kapalıysa süre sonunda onay veya ayrı bağlı talep mümkündür, eski kayıt otomatik kapanmaz. Ayar yoksa otomatik kapanış kapalıdır; geçerli takip bağlantısında ÇÖZÜLDÜ durumunda onay ve itiraz çalışır. Süre dışında açık yeni talep eylemi önceki kayda bağlı ayrı kayıt üretir; eski kaydın çözüm geçmişi korunur. Varsayılan saha süresi belirlenmedi.

**QR ve takip sınırı ([K03](DECISIONS.md#başlangıç-kararları)).** Oda QR'ı aktif karttan yalnız yeni talep açma otel/oda bağlamı sağlar; oda geçmişini, başka talepleri veya misafir kimliğini açmaz. Her açılan talep ayrı süreli ve iptal edilebilir takip bağlantısı alır. Bağlantı yalnız o talebin misafire açık durumunu, son güncellemesini ve çözüm açıklamasını gösterir; R2'de onay/itiraz eylemlerini sağlar. İç not, personel kimliği, hedef kuyruk ve tam olay geçmişi dönmez. Kart veya takip anahtarı geçersizse resepsiyon yolu gösterilir; süresi dolmuş takip bağlantısı başka talebe erişim sağlamaz.

### G3 · Sınırlar, öncelikler ve açık kararlar

| Öncelik | Kapsam |
|---|---|
| İlk demo (R1) | Otel/üyelik ayrımı, oda ve kategori eşleşmesi, QR formu, tekil açılış, bölüm kuyruğu, tek sorumlu, çözüm ve tek-talep takibi. |
| Vardiya sürümü (R2) | Resepsiyon kaydı, yönlendirme, devir, bekleme, itiraz, yeniden açma, kapanış, hedef süre ve uyarılar, vardiya ve yönetici görünümü, TR/EN tamamlamaları. |
| Sınırlı pilot (R3) | Gerçek otelde güvenli kurulum, geri yükleme, kullanım gözlemi ve [pilot ölçülerinin](pilot/ilk-otel.md) karşılaştırılması. |
| Pilot/işletme kanıtına bağlı | Native istemci, PMS, otomatik ödeme, olay dağıtımı ve metin sınıflandırma yalnız [koşula bağlı kararların](DECISIONS.md#koşula-bağlı-kararlar) şartları sağlanırsa değerlendirilir. |

Misafir üyeliği, rezervasyon ve muhasebe ilk satış kapsamı dışındadır. Acil durumlar için uygulamada otelin belirlediği doğrudan arama yolu görünür olmalı; uygulama acil müdahalenin yerine geçmez. İptal ve ayrı acil kategori davranışı saha teyidi alınana kadar kapsam dışıdır.

| Açık saha sorusu | Yanıtlayan | Etkilenen ürün kararı |
|---|---|---|
| Hangi kanallar, kategoriler ve departmanlar gerçekten kullanılıyor; eşleşmeyen iş kime düşüyor? | Resepsiyon ve otel müdürü | Kategori listesi, hedef kuyruk ve resepsiyon yedeği |
| Son açık iş kimden kime, hangi vardiya saatinde devredildi; kim yeniden atamaya yetkili? | Vardiya sorumlusu ve otel müdürü | Devir yetkisi, vardiya zamanları ve sahiplik görünümü |
| İlk üstlenme ve çözüm için hangi hedefler gerçekçi; hangi bekleme nedenleri süreyi durdurmalı? | Otel müdürü ve departman sorumluları | Kategori önceliği, hizmet süresi politikası ve uyarı eşiği |
| Misafir çözümü ne zaman teyit edebilir, itiraz penceresi ne olmalı; takip bağlantısının geçerliliği nasıl uyarlanmalı? | Otel müdürü ve resepsiyon | Kapanış/itiraz politikası ve takip süresi (güvenlik sınırları korunarak) |
| Acil isteklerde hangi doğrudan numara/iletişim yolu kullanılmalı; iptal kim tarafından hangi gerekçeyle yapılmalı? | Otel müdürü ve vardiya sorumlusu | Acil iletişim metni, gerekirse ayrı kategori ve iptal yetkisi |
| Misafirler hangi dilleri tercih ediyor ve çözüm açıklamalarını kim hazırlıyor? | Resepsiyon ve departman sorumluları | TR/EN içerik kapsamının doğrulanması ve ek dil ihtiyacı |

Hizmet hedefleri, itiraz penceresi ve pilot takip süresi ölçüm ve otel onayı olmadan sayısallaştırılmaz. R1.Y3.A2 uygulamasının yapılandırılabilir teknik takip varsayılanı pilot süresi kararı değildir. Pilot gözlem dönemi, örnek sayısı ve karşılaştırma yöntemi [ihtiyaç kaydında](pilot/ilk-otel.md) tanımlanır.

### İki vaka ile sözleşme kontrolü

- Havlu (R1): oda QR'ı → kat hizmetleri kuyruğu (AÇIK) → bölüm görevlisi üstlenir (İŞLEMDE) → aynı görevli teslim metnini girer (ÇÖZÜLDÜ). Misafir yalnız kendi takip bağlantısında durumu ve teslim metnini görür. R1'de çözüm terminal durumdur; yeni eylem yoktur. R2'de sonraki eylem misafir onayı/itirazı veya sistemin süre sonunda kapanışıdır.
- Klima (R2): resepsiyon telefonla gelen arızayı oda adına açar → teknik servis görevlisi üstlenir → vardiya bitiminde açık işin yeni sahibini vardiya sorumlusu kaydeder → yeni görevli aynı kimlikte işi sürdürüp çözüm metnini girer. Misafir bağlantıda durum ve çözümü görür, görevli değişimini veya iç notu görmez; çözüm sonrası onay/itiraz hakkı vardır.

## Ürünün olgunlaşma sırası

R0 sözleşme ve teknik temel, R1 gösterilebilir talep akışı, R2 vardiya işletimi, R3 sınırlı pilot, R4 ticari çıkıştır. Ticari hizmet ve ödeme kararları [karar kaydında](DECISIONS.md) tutulur. Uygulama durumu ve saha kanıtı [ROADMAP](../ROADMAP.md), görevler ve FINAL ölçütleri [ana planda](MASTER-PLAN.md) izlenir.
