# Tellboss 2.0 — Üretim ve piyasaya çıkış planı

**Sürüm 1.0 · 1 Aralık 2026 · Planlama belgesi**  
**Kapsam:** İlk ürün kararından bağımsız bir otelin ücretli kullanabileceği sürüme kadar.  
**Çalışma dalı:** `duayenalper/tellboss:v2` · Başlangıç commit’i `589f73c` · [Başlangıç sürümü](https://github.com/duayenalper/tellboss/tree/589f73c8651ae8764dda6352b43af05bae91c34d).

R4 teknik kabulünden sonraki otel ayarları ve müşteri demosu kapsamı: [R5 yol haritası](ROADMAP-R5.md). İlerleme ROADMAP.md’de tutulur.

## 1. Neyi piyasaya çıkarıyoruz?

Tellboss, otelin vardiyalar arasında kaybettiği misafir taleplerini takip eder. 304 numaralı odadaki misafir klima arızasını bildirir. Resepsiyon, işin teknik servise ulaştığını görür. Teknik görevli üstlenir. Vardiyası biterse açık işi sonraki sorumlu devralır. Misafir çözümü görür ve sorun sürüyorsa aynı kayıt üzerinden geri döner. Otel müdürü, beklemenin hangi aşamada oluştuğunu görebilir.

İlk müşteri varsayımı, resepsiyon ile en az iki operasyon departmanının ayrı çalıştığı bağımsız bir oteldir. İlk satın alma gerekçesi, bekleyen iş ve sorumlusunun vardiya değişiminde görünür kalmasıdır. Misafirin QR kullanması, bir kayıt açma yoludur. Telefonla arayan misafirin isteğini de resepsiyon aynı kuyruğa girebilir. Otel, en çok talebi hangi kanal alıyorsa oradan başlayabilir.

**Önerilen başlangıç kararları.** Bir geliştiriciyle yürütülebilen TypeScript modüler monolit, NestJS API, PostgreSQL ve Prisma, misafir/personel/yönetici için role uygun Next.js ekranları, mobil öncelikli TR/EN misafir deneyimi. İlk personel arayüzü mobil web. Pilot, kapalı uygulamada bildirim veya cihaz entegrasyonunun vazgeçilmez olduğunu gösterirse Expo yolu açılır. Misafir üyeliği, rezervasyon/muhasebe ürünü, yapay zekâ sınıflandırması ve PMS entegrasyonu ilk satışın bağımlılıkları arasında yer almaz. Her otel için kapsam ve yetki ise ilk veri modelinden itibaren geçerlidir.

## 2. Harita nasıl işletilir?

| Vade | Roadmap | İşletmenin görebileceği sonuç | Çıkış kararı |
|---|---|---|---|
| Kısa | R0 · Temel | Üzerinde çalışılabilen repo, veri sözleşmesi ve iki örnek otel | Temel kabul edildi |
| Kısa | R1 · Talep | Bir oda talebi açılır, sahiplenilir, çözümü misafire ulaşır | Ürün gösterilebilir |
| Orta | R2 · Vardiya | Yanlış departman, devir, gecikme ve itiraz yönetilir | Pilot adayı sürüm |
| Orta | R3 · Saha | Sınırlı kapsamda gerçek vardiyalarda kullanım gözlenir | Genişlet, düzelt/uzat veya kapat |
| Uzun | R4 · Ticari sürüm | İkinci otel kurulabilir, hizmet satılabilir, destek ve kapanış işletilebilir | Satışa hazır / yayımlandı / ilk ödeme ayrı işaretlenir |

Vadeler teslim tarihi taahhüdü yerine bağımlılıkla tanımlanır. İlk iki roadmap sonunda gerçek bir ürün demosu çıkar. Pilot oteli bulma, yetkiliyle görüşme ve başlangıç verisi toplama kısa vadede başlayabilir. Bu dış işler R3’e kadar beklemek zorunda değildir. Gerçek müşteriye erişim ve satın alma süresi mühendislik tahmininden ayrı izlenir.

**Kimlik sistemi.** `R1.Y4.A1.G2` sırasıyla roadmap, yol, adım, görevi gösterir. Bir yol tek bir işlev kümesidir. Bir adım tek uygulama promptu için varsayılan büyüklüktür. Her adımda G1, G2 ve G3 ayrı geliştirme işleridir. Örneğin G2’nin yeri veya adı değişse bile eski kimlik başka bir işe verilmez. Aşağıdaki “önkoşul” satırı adımın tüm görevleri için geçerlidir. Aksi yazılmadıkça G1 → G2 → G3 izlenir. Adım sonunda tarif edilen davranış **roadmap FINAL’ında** sınanır. Görevi yazan model, bu davranışı FAST sırasında kanıtlanmış saymaz.

**Yürütme sırası.** Aynı roadmap içinde önkoşulun uygulanması ve ilgili teknik kontrolün geçmesi bağımlı adıma geçmek için yeterlidir. Roadmap’ler arasında bir önceki FINAL kararı esastır. Sonraki adımı belirlerken açık engelleri çıkar, hazır adımlar arasında bir sonraki otel akışını tamamlayan en düşük numaralı adımı seç. Örneğin R1.Y3.A2 ile R1.Y4.A1, talep oluşturma hazır olduğunda bağımsız ilerleyebilir ve R1.Y4.A2’de birleşir. Tek geliştirici ikisini sırayla yapabilir. Paylaşılan veri veya API sözleşmesi değiştiğinde etkilenen alt adımların kimlikleri ROADMAP satırına eklenir.

**Durum ve kanıt.** `PLANLANDI → UYGULANIYOR → UYGULANDI → DOĞRULANDI`. Engel varsa `BLOKE`, düzeltme gerekiyorsa `DÜZELTMEDE`. Bir roadmap FINAL’ına ait teknik kabul, saha kabulü ve canlı yayın ayrı alanlardır. Bir commit yalnızca hangi kodun üretildiğini gösterir. Her roadmap için tek kapanış özeti tutulur. Sonraki oturum roadmap’in ilk uygulanabilir adımını başlangıç commit’iyle birlikte devralır.

## 3. Ürün, veri ve mühendislik standartları

| Alan | Uygulanacak karar | Haritadaki sahibi |
|---|---|---|
| Otel sınırı | Kurumsal veriyi otelle ilişkilendir. Aktif oteli doğrulanmış üyelikten çöz. İlişkilerin aynı otele ait olmasını veri katmanında da koru. İzinsiz alanlar, raporlar ve arka plan işleri de aynı kurala bağlı. | R0.Y2.A2, R1.Y1.A2, R2.Y3.A2 |
| Kayıt türleri | Çekirdekte Hotel, Membership, Room, Department, Category, Request ve RequestEvent bulunur. Talep güncel durumu, olay kaydı geçmişi taşır. Açılış kanalı, yönlendirme, sahip ve zamanlar ayrı alanlardır. | R0.Y2.A2, R1.Y2–Y4 |
| Misafir | Oda QR’ı yalnızca yeni talep açma bağlamıdır. Misafir görünümü tek talebe bağlıdır. İç not ve personel detayları ayrı tutulur. Formda kişisel bilgi ihtiyacını asgari tut. | R1.Y2.A2, R1.Y3.A1–A2 |
| Olay ve tekrar | Talep açma, sahiplenme, devir, çözme, yeniden açma ve kapanışta işlem ile olay kaydı birlikte yazılır. Tekrar denemeler ikinci kayıt veya ikinci uyarı yaratmaz. | R1.Y3.A1, R1.Y4, R2.Y1–Y2 |
| Zaman | Olay zamanları ortak zaman standardında tutulur. Vardiya, gün ve rapor seçili otelin saat diliminde gösterilir. İlk üstlenme ve çözüm ayrı ölçülür. | R2.Y2.A1, R2.Y3.A2 |
| Arayüz | Misafire tek ana eylem, personele sıradaki iş ve sorumlu, yöneticiye gecikme ve devir görünür. Kısa Türkçe metin, çevrilebilir anahtarlar ve durumun renge bağımlı olmadığı tasarım. | R0.Y3.A1, R1.Y3–Y4, R2.Y3 |
| Ağ kesintisi | Ekran gönderiliyor/gönderildi/yeniden dene durumlarını ayırır. Başarı yalnız sunucu kaydından sonra görünür. Bağlantı dönünce kuyruk yeniden okunur. | R1.Y3.A1, R1.Y4.A1, R2.Y2.A2 |
| Veri geçişleri | Migration sürümlenir. Paylaşılan veya gerçek veriyle çalışan sürümlerde değişiklik önce uyumlu biçimde genişletilir, veri taşınır, eski alan sonraki güvenli sürümde kaldırılır. Geri dönüşte veri etkisi ayrıca incelenir. | R0.Y2.A2, R3.Y1 |
| Sürüm ve işletim | Her kapanış, doğrulanan commit’e bağlıdır. Dağıtım, migration, izleme, olay sahibi ve geri dönüş pilot öncesi birlikte ele alınır. | R3.Y1, R4.Y3 |
| Proje hafızası | README kurulum ve ürünü, AGENTS çalışma kurallarını, ROADMAP görev durumu/bağımlılıkları taşır. Ayrıntılı sözleşmeye bir yerden referans ver. Ek belge yalnız birden fazla paketin aynı kararı kullanması gerektiğinde açılır. | R0.Y1–Y3 |

**Rol sınırları**

| Rol | Kapsam ve eylem |
|---|---|
| Misafir | Aktif oda QR’ından talep açar. Kendisine verilen bağlantı üzerinden o talebin misafir durumunu izler ve açık politikaya göre geri bildirim verir. |
| Departman personeli | Yetkili olduğu otel ve bölüm kuyruğunu görür. Uygun işi üstlenir, durum ve çözüm bilgisi girer. |
| Resepsiyon | Otel içindeki istekleri oda adına kaydeder, yönlendirmeyi düzeltir ve sahipsiz işi vardiya sorumlusuna iletir. |
| Vardiya sorumlusu | Tanımlı görev alanlarında devir, yeniden atama ve gecikme müdahalesini yönetir. |
| Otel yöneticisi | Kendi otelinin üyeliklerini, odalarını, kurallarını ve raporlarını yönetir. |
| Tellboss işletmecisi | Müşteri kurulumunu, hizmet hakkını, destek ve işletim durumunu yönetir. Müşteri içeriğine ihtiyaç duyan destek erişiminin kapsamı, süresi ve kaydı ayrıca belirlenir. |

## 4. Geliştirme iş kırılımı

Her adımın sonundaki ölçüt, adımdaki üç görevin birlikte üretmesi gereken sonucu anlatır. **Beş roadmap, 16 yol, 32 adım ve 96 çekirdek görev** bulunur. Koşula bağlı ilaveler Bölüm 6’dadır.


### R0 · Ürün ve mühendislik temeli

**Kısa vade.** Başlangıç koşulu: Başlangıç. **Roadmap çıktısı:** Temiz ortamda çalışan web–API–PostgreSQL bağlantısı ve sürümlenmiş ürün sözleşmesi.


#### R0.Y1 · Otel işleyişi ve ürün sözleşmesi


**R0.Y1.A1 · İlk otelin ihtiyacını tanımla**  
Önkoşul: Başlangıç.

- `R0.Y1.A1.G1` — Alıcıyı, resepsiyon görevlisini, vardiya sorumlusunu ve misafiri ayrı yaz.
- `R0.Y1.A1.G2` — Havlu isteği ve klima arızasının mevcut ve hedef akışlarını çıkar.
- `R0.Y1.A1.G3` — Pilot adayı biliniyorsa mevcut işleyişi teyit et, yoksa varsayımları ve görüşme sorularını işaretle.

**FINAL ölçütü:** İki gerçekçi vaka, bunlardan fayda sağlayan kişi ve başarı ölçüsü aynı sayfada.


**R0.Y1.A2 · İlk sürüm sözleşmesi**  
Önkoşul: R0.Y1.A1.

- `R0.Y1.A2.G1` — Desteklenen kategorileri, talep alanlarını, TR/EN metin kapsamını ve rollerin yetkilerini belirle.
- `R0.Y1.A2.G2` — Talep durumlarının geçişlerini, sorumluyu ve misafire görünen bilgileri tanımla.
- `R0.Y1.A2.G3` — Ürün sınırını, öncelikleri ve açık kararları tek kayda geçir.

**FINAL ölçütü:** Her durum değişikliğinin sahibi ve her alanın görünürlüğü belli.


#### R0.Y2 · Repo ve teknik sözleşmeler


**R0.Y2.A1 · Geliştirme alanı**  
Önkoşul: Başlangıç.

- `R0.Y2.A1.G1` — v2 dalındaki başlangıcı doğrula ve pnpm çalışma alanını kur.
- `R0.Y2.A1.G2` — Next.js web ile NestJS API uygulamalarını ve ilgili ortak tip paketini tanımla.
- `R0.Y2.A1.G3` — Yerel PostgreSQL, örnek ortam değişkenleri ve tek başlangıç komutunu hazırla.

**FINAL ölçütü:** Yeni checkout, yazılı kurulum yoluyla açılabiliyor.


**R0.Y2.A2 · İletişim ve veri sözleşmesi**  
Önkoşul: R0.Y2.A1 + R0.Y1.A2.

- `R0.Y2.A2.G1` — OpenAPI üzerinden istek, cevap ve kararlı hata kodlarını yayımla.
- `R0.Y2.A2.G2` — Kimlik→otel üyeliği çözümü ile veri erişim sınırını belirle.
- `R0.Y2.A2.G3` — Prisma migration zincirini ve iki otelli sentetik veri üretimini oluştur.

**FINAL ölçütü:** Web, API ve PostgreSQL aynı örnek işlemde buluşuyor.


#### R0.Y3 · Tasarım ve çalışma standardı


**R0.Y3.A1 · Misafir ve vardiya ekranlarının temeli**  
Önkoşul: R0.Y1.A2.

- `R0.Y3.A1.G1` — QR açılışından takip sayfasına kadar mobil ekran akışını çiz.
- `R0.Y3.A1.G2` — Personel kuyruğu ve yöneticiye devirde gerekli bilgi hiyerarşisini tanımla.
- `R0.Y3.A1.G3` — Ortak form, dokunma hedefi, klavye odağı, yüklenme, boş liste ve hatadan dönüş davranışını kodla.

**FINAL ölçütü:** Örnek ekranlar dar telefonda ve masaüstünde okunabiliyor.


**R0.Y3.A2 · Geliştirme komutları**  
Önkoşul: R0.Y2.A1.

- `R0.Y3.A2.G1` — README, AGENTS ve ROADMAP için tekil sorumlulukları yaz.
- `R0.Y3.A2.G2` — Etkilenen paketin tip/derleme ve şema kontrol komutlarını tanımla.
- `R0.Y3.A2.G3` — FAST ve FINAL komutlarını CI aşamalarına bağla, paket durum satırını belirle.

**FINAL ölçütü:** Tek paket komutu ile roadmap kapanış komutunun kapsamı açık.


### R1 · Bir talebin baştan sona çözülmesi

**Kısa vade.** Başlangıç koşulu: R0-FINAL. **Roadmap çıktısı:** Misafir talep açıyor, doğru otelin personeli üstleniyor, misafir sonucu izliyor.


#### R1.Y1 · Personel kimliği ve kapsamı


**R1.Y1.A1 · Personelin otele giriş yapması**  
Önkoşul: R0-FINAL.

- `R1.Y1.A1.G1` — Otel, kullanıcı ve otel üyeliğini ayrı kayıtlar olarak oluştur.
- `R1.Y1.A1.G2` — Personel daveti, giriş, çıkış ve süresi biten daveti yenileme işlemlerini bağla.
- `R1.Y1.A1.G3` — Otel seçimi ve aktif üyelik denetimini sunucuda uygula.

**FINAL ölçütü:** İki otelde farklı role sahip aynı kullanıcı doğru kapsamla açılıyor.


**R1.Y1.A2 · Roller ve görünürlük**  
Önkoşul: R1.Y1.A1.

- `R1.Y1.A2.G1` — Yönetici, vardiya sorumlusu, resepsiyon ve departman personeli işlemlerini yetki matrisine bağla.
- `R1.Y1.A2.G2` — Liste, detay, değişiklik ve dışa aktarım için ortak otel kapsamı uygula.
- `R1.Y1.A2.G3` — Üyeliği kaldırılan personelin erişimini ve üzerindeki açık işleri ele al.

**FINAL ölçütü:** Kendi oteli/departmanı ve yetki sınırı tüm giriş noktalarında tutarlı.


#### R1.Y2 · Oda, kategori ve QR


**R1.Y2.A1 · Operasyon tanımları**  
Önkoşul: R1.Y1.A2.

- `R1.Y2.A1.G1` — Oda, departman ve hizmet kategorisinin otel içindeki benzersizlik kurallarını uygula.
- `R1.Y2.A1.G2` — Kategoriye birincil departman ve resepsiyon yedeği ata.
- `R1.Y2.A1.G3` — Pasifleştirilen oda veya bölümün açık taleplerini koru.

**FINAL ölçütü:** Havlu kat hizmetlerine, yapılandırılmamış kategori resepsiyona gider.


**R1.Y2.A2 · Odaya özel QR yaşam döngüsü**  
Önkoşul: R1.Y2.A1.

- `R1.Y2.A2.G1` — Sunucuda oda bağlamını çözen iptal edilebilir QR anahtarı üret.
- `R1.Y2.A2.G2` — Oda adı ve otel adı bulunan basılabilir kart hazırla.
- `R1.Y2.A2.G3` — QR yenileme, iptal ve eski kart için resepsiyon yönergesini bağla.

**FINAL ölçütü:** Yeni QR doğru odayı açar, eski kart işlem yapamaz.


#### R1.Y3 · Misafir talebi ve takip


**R1.Y3.A1 · Talep açılışı**  
Önkoşul: R1.Y2.A2 + R0.Y3.A1.

- `R1.Y3.A1.G1` — Üyeliksiz mobil sayfada dili, kategoriyi ve isteğe bağlı notu göster.
- `R1.Y3.A1.G2` — Tekrar gönderimi aynı talebe bağlayan istek anahtarı ve atomik kayıt oluştur.
- `R1.Y3.A1.G3` — Otel, oda ve hedef kuyruk bilgisini sunucu tarafında kaydet.

**FINAL ölçütü:** Çift dokunuş veya yanıt kaybı sonrası yeniden denemede tek talep oluşur.


**R1.Y3.A2 · Misafir takip bağlantısı**  
Önkoşul: R1.Y3.A1.

- `R1.Y3.A2.G1` — Her talep için ayrı süreli takip anahtarı üret.
- `R1.Y3.A2.G2` — Sadece misafire açık durumları ve son güncellemeyi göster.
- `R1.Y3.A2.G3` — Bağlantı sona erince veya iptal edilince resepsiyon yolunu sun.

**FINAL ölçütü:** Aynı odanın QR’ı başka bir misafirin talep geçmişini açmaz.


#### R1.Y4 · Personel kuyruğu ve çözüm


**R1.Y4.A1 · Kuyruğu gör ve görevi üstlen**  
Önkoşul: R1.Y3.A1 + R1.Y1.A2.

- `R1.Y4.A1.G1` — Departman kuyruğunda oda, kategori, durum ve geçen süreyi göster.
- `R1.Y4.A1.G2` — İlk üstleneni atomik olarak kaydet ve olayı aynı işlemde yaz.
- `R1.Y4.A1.G3` — Yinelenen işlemde aynı sonucu, yarış kaybedildiğinde güncel sahibi göster.

**FINAL ölçütü:** İki görevli aynı anda üstlenince tek sorumlu görünür.


**R1.Y4.A2 · Çözümü misafire ulaştır**  
Önkoşul: R1.Y4.A1 + R1.Y3.A2.

- `R1.Y4.A2.G1` — İşleme al ve çözüldü eylemlerini yetkili sorumluya bağla.
- `R1.Y4.A2.G2` — İç not ile misafire gösterilen açıklamayı ayır.
- `R1.Y4.A2.G3` — İşlem geçmişini, çözüm zamanını ve takip ekranındaki güncellemeyi bağla.

**FINAL ölçütü:** Misafir sonucu görür, iç not personele aittir.


### R2 · Vardiyalar boyunca güvenilir işletim

**Orta vade.** Başlangıç koşulu: R1-FINAL. **Roadmap çıktısı:** Resepsiyon, saha personeli ve vardiya yöneticisi istisnaları birlikte yönetiyor.


#### R2.Y1 · İstisnalar ve vardiya devri


**R2.Y1.A1 · Yönlendirme ve yeniden atama**  
Önkoşul: R1-FINAL.

- `R2.Y1.A1.G1` — Yanlış departmana giden işi gerekçesiyle yeni kuyruğa taşı.
- `R2.Y1.A1.G2` — Meşgul/ayrılan personelden işi devralma yetkisini sınırla.
- `R2.Y1.A1.G3` — İlk açılış zamanını koru ve devir olayını kaydet.

**FINAL ölçütü:** Yönlendirmede talep kimliği ve toplam bekleme süresi korunur.


**R2.Y1.A2 · Bekleme, itiraz ve kapanış**  
Önkoşul: R2.Y1.A1.

- `R2.Y1.A2.G1` — Bekleme nedenini ve sonraki sorumluyu kaydet.
- `R2.Y1.A2.G2` — Çözülen talebi misafir onayı veya ayarlanmış süre sonunda kapat.
- `R2.Y1.A2.G3` — Süre içindeki itirazı aynı kayda bağlayıp tekrar aç, süre dışındaysa bağlantılı yeni kayıt aç.

**FINAL ölçütü:** İtirazın ardından kuyruk, sahip ve geçmiş aynı hikâyeyi gösterir.


#### R2.Y2 · Hedef süre ve bildirim


**R2.Y2.A1 · Hedef süre hesabı**  
Önkoşul: R1-FINAL.

- `R2.Y2.A1.G1` — Kategori önceliği ve otelin saat dilimine göre hedef politikası tanımla.
- `R2.Y2.A1.G2` — İlk üstlenme ve çözüm sürelerini ayrı hesapla.
- `R2.Y2.A1.G3` — Bekleme, devir ve yeniden açılmada saatin hangi durumda durduğunu belirle.

**FINAL ölçütü:** Gece vardiyası ve bölüm değişiminde süre aynı kurala göre hesaplanır.


**R2.Y2.A2 · Teslim ve gecikme**  
Önkoşul: R2.Y2.A1 + R2.Y1.A1.

- `R2.Y2.A2.G1` — Kayıtlı olaydan işlem sonrası bildirim üret ve teslim durumunu sakla.
- `R2.Y2.A2.G2` — Teslim hatasında tekrar dene, mükerrer bildirimi engelle.
- `R2.Y2.A2.G3` — Süre aşımında sırasıyla vardiya sorumlusuna ve yönetici kuyruğuna bildir.

**FINAL ölçütü:** Bağlantı geri geldiğinde kuyruk toparlanır, aynı eşik için tek uyarı oluşur.


#### R2.Y3 · Vardiya ve yönetici deneyimi


**R2.Y3.A1 · Personelin günlük iş ekranı**  
Önkoşul: R2.Y1.A2 + R2.Y2.A1.

- `R2.Y3.A1.G1` — Bekleyen, benim işlerim ve geciken görünümlerini kur.
- `R2.Y3.A1.G2` — Resepsiyonun telefon/yüz yüze gelen isteği doğru oda adına açmasını sağla.
- `R2.Y3.A1.G3` — Vardiya sonu açık işler ve devir alan sorumlu özetini göster.

**FINAL ölçütü:** Sonraki vardiya açık işi kimin devraldığını görebilir.


**R2.Y3.A2 · Yönetici görünümü ve dil**  
Önkoşul: R2.Y3.A1 + R2.Y2.A2.

- `R2.Y3.A2.G1` — Yöneticiye otel kapsamlı açık işler, gecikmeler ve departman dağılımını sun.
- `R2.Y3.A2.G2` — Rapor dönemini, paydaları ve saat dilimini ortak hesaplarla bağla.
- `R2.Y3.A2.G3` — Misafir akışındaki TR/EN metinleri ve personelin iki ekrandaki terimlerini tamamla.

**FINAL ölçütü:** Yönetici sayısı aynı filtreli kuyruğun sayısıyla tutarlıdır.


### R3 · Gerçek otelde sınırlı pilot

**Orta vade.** Başlangıç koşulu: R2-FINAL. **Roadmap çıktısı:** Bir otelde gerçek vardiyalar pilotu işletiyor ve yönetici sonuç hakkında karar verebiliyor.


#### R3.Y1 · Dağıtım ve kurtarma


**R3.Y1.A1 · Pilot ortamı**  
Önkoşul: R2-FINAL.

- `R3.Y1.A1.G1` — Staging ve pilot yapılandırmasını, gizli değerleri ve dağıtım kimliğini ayır.
- `R3.Y1.A1.G2` — Sürümlü dağıtım, migration sırası ve gerekiyorsa önceki uyumlu sürüme dönüş yolunu oluştur.
- `R3.Y1.A1.G3` — Hata, geciken kuyruk ve teslim aksaklıkları için sorumluya uyarı bağla.

**FINAL ölçütü:** Bir sürümün nerede çalıştığı, kimin olayları aldığı ve geri dönüş yolu bilinir.


**R3.Y1.A2 · Veri kurtarma ve gizlilik**  
Önkoşul: R3.Y1.A1.

- `R3.Y1.A2.G1` — Yedekleme sıklığı, saklama süresi, kurtarma hedefi ve yetkili kişiyi kaydet.
- `R3.Y1.A2.G2` — Boş ortama geri yükleme ve olay anında yazmaları uzlaştırma yordamı oluştur.
- `R3.Y1.A2.G3` — Otel bazında erişim, dışa aktarım, silme ve kayıtlardan hassas içeriği ayıklama akışını kur.

**FINAL ölçütü:** Pilot kapısında sentetik yedekten açık işler ve geçmişi geri geliyor.


#### R3.Y2 · Otel kurulumu ve saha


**R3.Y2.A1 · Pilot oteli yapılandır**  
Önkoşul: R2-FINAL.

- `R3.Y2.A1.G1` — Otel yöneticisiyle kat, vardiya, sorumlu ve destek kanalını seç.
- `R3.Y2.A1.G2` — Önizlemeli ve tekrar çalıştırılabilir oda/departman aktarımı kur.
- `R3.Y2.A1.G3` — QR kartlarını oda listesiyle eşleştir ve personel için tek vardiyalık kullanım yönergesi hazırla.

**FINAL ölçütü:** Pilot katın oda kartları, hesapları ve yedek resepsiyon yolu hazır.


**R3.Y2.A2 · Sınırlı kullanımı yürüt**  
Önkoşul: R3.Y2.A1 + R3.Y1.A2.

- `R3.Y2.A2.G1` — PİLOT-GİRİŞ kapısında kurulum ve kurtarma provasını tamamla.
- `R3.Y2.A2.G2` — Seçili vardiyada gerçeği temsil eden saha verilerini ve personelin tekrar giriş işini izle.
- `R3.Y2.A2.G3` — Misafirin kayıt oluşturamadığı durumda resepsiyon yolunu, sorun sahibini ve geri çekmeyi işlet.

**FINAL ölçütü:** Yetkili otel sorumlusu sorunları ve vardiyadaki fiilî kullanımı teyit eder.


#### R3.Y3 · Etki ve ürün kararı


**R3.Y3.A1 · Pilotu ölç**  
Önkoşul: R3.Y2.A1.

- `R3.Y3.A1.G1` — Önceki talep kanalından otelin sağlayabildiği başlangıç değerlerini al.
- `R3.Y3.A1.G2` — Uygun talep sayısı, ilk üstlenme, hedefte çözüm, itiraz ve vardiya kullanımını tanımla.
- `R3.Y3.A1.G3` — Kat/kanal/vardiya kırılımı ve eksik veri işaretini rapora ekle.

**FINAL ölçütü:** Yönetici sonucu hangi dönem ve kayıtlar için okuduğunu bilir.


**R3.Y3.A2 · Pilot sonucunu karara çevir**  
Önkoşul: R3.Y2.A2 + R3.Y3.A1.

- `R3.Y3.A2.G1` — Teknik sorun, yapılandırma ve benimseme sorunlarını ayır.
- `R3.Y3.A2.G2` — Tekrarlanan sorunu ilgili göreve bağla, gerekirse aynı vardiyada tekrar pilot yap.
- `R3.Y3.A2.G3` — Pilot yöneticisinin devam, uzatma veya sonlandırma kararını gerekçesiyle kaydet.

**FINAL ölçütü:** Pilot değerlendirmesi ve ikinci otele taşınacak kurulum tarifi var.


### R4 · Ücretli müşteri ve genel satışa çıkış

**Uzun vade.** Başlangıç koşulu: R3-FINAL. **Roadmap çıktısı:** İkinci otel kurulabiliyor, hizmet ücretlendirilebiliyor, desteklenebiliyor ve sonlandırılabiliyor.


#### R4.Y1 · Tekrarlanabilir müşteri kurulumu


**R4.Y1.A1 · Yeni oteli bağımsız aç**  
Önkoşul: R3-FINAL.

- `R4.Y1.A1.G1` — Otel oluşturma, yönetici daveti ve varsayılan yapılandırmayı tek akışa bağla.
- `R4.Y1.A1.G2` — Mükerrer kurulum ve yarım kalan aktarımda kaldığı yerden devamı uygula.
- `R4.Y1.A1.G3` — İlk otelden bağımsız ikinci otel için baştan sona kurulumu çalıştır.

**FINAL ölçütü:** İkinci otel, ilk otelin verisine veya elle veritabanı düzenlemeye ihtiyaç duymadan açılır.


**R4.Y1.A2 · Müşteri yönetimi ve ayrılış**  
Önkoşul: R4.Y1.A1 + R3.Y1.A2.

- `R4.Y1.A2.G1` — Paket, otel durumu, yönetici değişikliği ve yetkili destek işlemlerini kaydet.
- `R4.Y1.A2.G2` — Müşteriye kendi verisini dışa aktarma ve kapanış isteği sun.
- `R4.Y1.A2.G3` — Saklama politikasına göre erişimi sonlandır ve kapanışı doğrula.

**FINAL ölçütü:** İptal edilen otelin takvimi ve verisine erişen kişiler izlenebilir.


#### R4.Y2 · Tekliften tahsilata


**R4.Y2.A1 · İlk ticari teklif**  
Önkoşul: R3-FINAL.

- `R4.Y2.A1.G1` — Pilot verisine dayanarak hedef müşteri, dahil hizmet, birim ve destek kapsamını yaz.
- `R4.Y2.A1.G2` — İlgili dilde tanıtım, demo talebi, teklif kabulü ve işletme yetkilisi akışını oluştur.
- `R4.Y2.A1.G3` — Otel başına barındırma, destek ve kurulum maliyetlerini kaydet.

**FINAL ölçütü:** Bir otel yetkilisi kapsamı ve bedeli görüp onay verebiliyor.


**R4.Y2.A2 · Abonelik ve tahsilat**  
Önkoşul: R4.Y2.A1 + R4.Y1.A1.

- `R4.Y2.A2.G1` — Sözleşme dönemi ve hizmet hakkını ödeme kaydından ayrı tut.
- `R4.Y2.A2.G2` — İlk müşteriler için yetkili manuel ödeme teyidi bağla, otomasyon gerekirse sağlayıcı dalına geç.
- `R4.Y2.A2.G3` — Yenileme, gecikme, mükerrer ödeme, iptal ve dönem sonunu işle.

**FINAL ölçütü:** Aynı ödeme iki hizmet hakkı yaratmaz, gecikmede otel yetkilisi bilgilendirilir.


#### R4.Y3 · Destek ve sürüm yönetimi


**R4.Y3.A1 · Operasyon sorumluluğu**  
Önkoşul: R3-FINAL.

- `R4.Y3.A1.G1` — Destek kanalı, kapsamı, saatleri ve öncelikleri için sorumlu belirle.
- `R4.Y3.A1.G2` — Kesinti, yanlış odaya yönlendirme ve erişim sorunu için müdahale kayıtlarını hazırla.
- `R4.Y3.A1.G3` — Otel değişikliği taleplerini ortak ürünü bozmadan yapılandırma veya geliştirme kuyruğuna aktar.

**FINAL ölçütü:** Bir destek olayı açılıştan çözüm teyidine kadar izlenebilir.


**R4.Y3.A2 · Satışa açılacak sürüm**  
Önkoşul: R4.Y3.A1 + R4.Y1.A2 + R4.Y2.A2.

- `R4.Y3.A2.G1` — Dağıtılacak sürümü, migration’ları, geri dönüş seçeneğini ve duyuruyu hazırla.
- `R4.Y3.A2.G2` — Destek, ticari metinler ve veri işleme/saklama koşulları için işletme onayını al.
- `R4.Y3.A2.G3` — Canlı sağlık kontrolü, kurulum provası ve yayım sonrası gözlem sahibini belirle.

**FINAL ölçütü:** Yetkili kişi doğrulanmış sürümü yayına alabilir ve bir sorun çıktığında geri çekebilir.


## 5. Otelde işlemler hangi yollara ayrılır?

| Olay | Karar ve uygulanacak davranış | Uygulama adresi | FINAL’da gözlenecek sonuç |
|---|---|---|---|
| Misafir QR’ı okutur | Kart aktifse formu doğru otel ve oda bağlamında aç. Kullanımdan kalkmışsa resepsiyon bilgisine yönlendir. | R1.Y2.A2.G1–G3 | Yenilenmiş kart çalışır, eski kart yeni talep üretemez. |
| Misafir talebini gönderir | Kategorinin aktif departmanı varsa oraya, yoksa resepsiyon triyajına gönder. Aynı gönderim tekrarlanırsa önceki kaydı dön. | R1.Y2.A1.G2, R1.Y3.A1.G2–G3 | Aynı odanın iki farklı talebi ayrı, tek talebin iki gönderimi tek kayıt olur. |
| Telefonla istek gelir | Resepsiyon oda adına kayıt açar. Açılış kanalını ve kaydı açan personeli kaydet. | R2.Y3.A1.G2 | Telefon talebi QR talebiyle aynı kuyrukta, ayrı kanal etiketiyle görünür. |
| Departmanda aynı işe iki kişi basar | Henüz sahip yoksa kaydet. Sahip aynı kişiyse mevcut durumu dön. Sahip farklıysa güncel sorumluyu göster. | R1.Y4.A1.G2–G3 | Bir sorumlu ve bir sahiplenme olayı bulunur. |
| Odaya gidildiğinde parça eksik çıkar | Bekleme nedeni, sonraki sorumlu ve gerekiyorsa devam saati kaydedilir. Seçilen süre politikasını uygula. | R2.Y1.A2.G1, R2.Y2.A1.G3 | Yönetici bekleyen işi ve gecikmenin nedenini görür. |
| İş yanlış bölümdedir veya vardiya biter | Yanlış bölümde yeniden yönlendir. Doğru bölümde vardiya değişirse sorumluyu devret. İşin ilk açılış saati ikisinde de korunur. | R2.Y1.A1.G1–G3, R2.Y3.A1.G3 | Güncel kuyrukla geçmişteki sahiplik birbirini tutar. |
| Son tarih geçer | Hâlâ açıksa ilgili eşik için bir uyarı üret. Zaten çözüldüyse bekleyen uyarıyı etkisizleştir. | R2.Y2.A2.G1–G3 | Geç gelen bildirim çözülmüş işi yeniden gecikmiş göstermez. |
| Misafir çözümü değerlendirir | Onayda kapat. İtiraz penceresi açıksa aynı kaydı yeniden aç. Süre dışındaysa yeni kaydı öncekiyle ilişkilendir. | R2.Y1.A2.G2–G3 | İtiraz ayrı olay olarak görünür, eski çözüm zamanını silmez. |
| Saha kullanımı zayıf kalır | QR görünmüyorsa yerleşimi, çalışanlar işi çift giriyorsa vardiya akışını düzelt. Teknik hata varsa göreve dön. Gözlem yetersizse pilotu uzat. | R3.Y2.A1.G3, R3.Y3.A2.G1–G3 | Her bulgu bir sahip, bir sonraki eylem ve tekrar gözlem koşulu alır. |
| Otel ödemeyi geciktirir veya ayrılır | Sözleşme dönemine göre uyarı, yenileme ya da kapanış uygula. Veri teslimi ve silme takvimlerini ayrı izle. | R4.Y1.A2.G2–G3, R4.Y2.A2.G3 | Hizmet hakkı, ödeme kaydı ve kapanış tarihi uzlaştırılabilir. |

**Durum sözleşmesi.** R1’in en küçük akışı `AÇIK → İŞLEMDE → ÇÖZÜLDÜ`. R2 bunu `İŞLEMDE ↔ BEKLEMEDE`, `ÇÖZÜLDÜ → KAPALI` ve süre içinde `ÇÖZÜLDÜ → AÇIK` geçişleriyle genişletir. İlk üstlenme bilgisi kalıcıdır. Yeni atama, itiraz veya tekrar çözüm ayrı bir olay oluşturur. Yanlış departman ve vardiya devri, sahiplik değişikliğidir. İptal veya acil durum kategorisi otel için gerekliyse R0.Y1.A2’de sorumlu ve iletişim yolu ayrıca kararlaştırılır. Uygulamanın karşılayamadığı acil istekler için otelin belirlediği doğrudan arama yolu görünür olmalıdır.

## 6. Koşullu geliştirme yolları

Aşağıdaki yolların her biri açık bir karar noktasına bağlıdır. Talep veya önkoşul gerçekleşirse ilgili roadmap’e alınır. Aksi halde çekirdek sıra devam eder. Karar verildiğinde dalın sahibi, gerekçesi ve kapsamı ROADMAP’te tek satırdır.

| Yol / adım | Ne zaman açılır? | Adıma ait geliştirme görevleri | Nereye döner? |
|---|---|---|---|
| X1.Y1.A1 · Personel mobil uygulaması | Pilot, tarayıcı kapalıyken gereken uyarının veya zorunlu bir cihaz özelliğinin web sürümüyle karşılanamadığını gösterirse | G1 Expo personel istemcisini ortak API’ye bağla. G2 Giriş, kuyruk, üstlenme ve derin bağlantıyı taşı. G3 İzin reddi, oturum sonu ve bildirim teslimini gerçek cihazda FINAL sırasında doğrula. | R3.Y3.A2 yeniden pilot. Seçilmezse mobil web ile devam. |
| X2.Y1.A1 · PMS bağlantısı | İkinci bir veri girişi iş yükü doğuruyor ve müşteri, sağlayıcı erişimi ve kullanım kapsamını sağlıyorsa | G1 Oda/konaklama eşlemesini ve veri sahibini tanımla. G2 Tek sağlayıcı için tek yönlü eşitleme, mükerrer olay ve uzlaştırmayı uygula. G3 Sağlayıcı kesintisinde manuel işlemi ve yeniden eşitlemeyi kur. | R4.Y1.A1 bağımsız kurulum. Sağlayıcı yoksa CSV/manuel kurulum. |
| X3.Y1.A1 · Otomatik ödeme | Manuel teyit satış hacmini karşılamadığında veya iş modeli gerektirdiğinde | G1 Sağlayıcı, ürün/paket eşlemesi ve test hesabını seç. G2 Onaylı bildirimlerden tekilleştirilmiş ödeme kaydı üret. G3 İade, gecikme, iptal ve hesap mutabakatı akışını ekle. | R4.Y2.A2 hizmet hakkı ve R4-FINAL. |
| X4.Y1.A1 · Olay dağıtımını büyütme | Ölçümlerde bildirim veya kuyruk gecikmesi otelle kararlaştırılan sınırı düzenli aştığında | G1 Darboğazı aynı veri ve eşzamanlılıkla ölç. G2 Gereğine göre sorgu/indeks iyileştirmesi, ayrı işleyici veya WebSocket uygula. G3 Önce/sonra gecikmesini ve hata toparlanmasını karşılaştır. | Sorunun açıldığı roadmap’in FINAL’ı. |
| X5.Y1.A1 · Serbest metin sınıflandırma | Kategorisiz isteklerde manuel yönlendirme yükü pilotta ölçülürse | G1 Onaylı örneklerle kategori doğruluk hedefi belirle. G2 Personele öneri ve manuel düzeltme sun. G3 Düşük güvende resepsiyona düşme ve izleme ekle. | Yeni özellik dalgası. İlk satış takviminden bağımsızdır. |

## 7. FAST ve FINAL çalışma standardı

| Aşama | Ne yapılır? | Yazılı çıktı |
|---|---|---|
| Roadmap başı | Hedefi, kapsamı, yol/adımları, bağımlılıkları ve FINAL senaryolarını birlikte belirle. Paket promptlarını aynı plan oturumunda hazırla. | Bir roadmap ve adım başına kopyalanabilir prompt. |
| FAST | Tek aktif adımı normal kullanıcı giriş noktalarına bağla. Değişen paketin uygun derleme veya tip kontrolünü çalıştır. Şema değiştiyse şemayı doğrula. Aynı kontrolü iki kez çalıştırma. | Bir anlamlı commit, bir durum satırı, konuşmada en fazla beş satır. |
| FAST sırasında teknik engel | Yanlış import veya tip gibi hatayı aynı adımda düzelt. Ortak sözleşme değişikliği gerekiyorsa etkilenen görevleri kaydet. Gerçek engelde hangi önkoşulun eksik olduğunu bildir. | Tek satır engel veya etkilenmiş görev kimliği. |
| FINAL | Roadmap’in senaryolarını birlikte çalıştır. Bulunan sorunu ilk hatalı göreve bağla, düzelt ve etkilenen senaryoları tekrar çalıştır. Önceki roadmap’ten devralınan kritik akışları tekrar kontrol et. | Tek kapanış özeti. Commit, ortam, sonuç, açık sorun ve karar. |
| Pilot ve ticari sürüm | Ürün kodu yine paketlerle geliştirilir. Gerçek veriyle kullanılacak yeni sürüm, ilgili FINAL ve yayın kararından sonra dağıtılır. | Sürüm kimliği, ortam, karar sahibi ve gözlem sonucu. |

FAST sırasında rutin tarayıcı senaryosu, tam regresyon, paket başına puanlama, ekran görüntüsü arşivi veya uzun sonuç dosyası istenmez. “Uygulandı” bildirimi fonksiyonel kabulü FINAL’a bırakır. Kontrolleri birleştirmek, tekrar yazılan prompt, rapor ve log miktarını azaltır. Verim karşılaştırması yapılacaksa **roadmap’in toplam** geliştirme + FINAL + yeniden işleme süresi ve erişilebilen token tüketimi ölçülür. Ölçüm yoksa tasarruf yüzdesi atanmaz.

**Varsayılan teslim birimi** bir adımdır. Üç görevi üç ayrı oturuma bölmek gerekmez. Bir adım iki bağımsız özellik haline gelirse `A1a/A1b` olarak ayır ve önkoşulu güncelle. Aynı oturumda başka adıma geçiş, ancak kullanıcının açıkça o adımları birlikte istemesiyle yapılır. Başlangıç rehberi ve repo ortak kuralları bir kez tutulur. Her prompta bütün yol haritası kopyalanmaz. Yerel commit, uzak dala push, ana dala birleştirme ve yayın ayrı işlemlerdir. Yürütme promptu o iş için yetkili işlemi belirtir.

## 8. Roadmap kapanışları ve düzeltme döngüsü

| Kapanış | Senaryo / doğrulama | Geçiş koşulu | Sorun çıkarsa |
|---|---|---|---|
| R0-FINAL | Temiz kurulum, web–API–DB örnek çağrısı, migration, iki örnek otel, sözleşmeden istemci üretimi veya doğrulaması, temel mobil görünüm. | İkinci bir checkout aynı komutlarla başlar ve aynı sözleşmeyi kullanır. | R0.Y2 kurulumu veya veri sözleşmesi, R0.Y3 komutlar. |
| R1-FINAL | 304 numaralı odadan talep aç. İki görevli üstlensin. Kazanan çözsün, misafir sonucu görsün. İkinci otel, eski QR ve tekrar gönderim senaryolarını da çalıştır. | Geçerli akış tamamlanır. Oteller arası veri görünürlüğü, mükerrer kayıt ve çift sahiplik bulunmaz. | Kapsam R1.Y1, QR R1.Y2, tekrar R1.Y3, sahiplik R1.Y4. |
| R2-FINAL | Yanlış bölüm → devir → bekleme → gecikme → çözüm → itiraz → yeniden çözüm. Telefonla kayıt ile gece vardiyasını da dahil et. | Olay geçmişi, kuyruk, uyarı ve rapor aynı sonucu verir. R1 çekirdek akışı çalışır. | Zaman hesabı R2.Y2.A1, teslim R2.Y2.A2, sahiplik R2.Y1, rapor R2.Y3. |
| R3-FINAL / PİLOT-GİRİŞ | Pilot sürümünü sabitle. İki otelli erişim sınırını, basılı QR’ı desteklenen gerçek telefonda, açık talepli yedekten geri yüklemeyi, dağıtım geri dönüşünü ve sorumluya ulaşan uyarıyı doğrula. Otel yetkilisinin kapsam onayını al. | Pilot kat, vardiya, destek sorumlusu ve telefonla yedek süreç belli. Temel işletim kanıtları mevcut. | Teknik eksikte R3.Y1/R3.Y2; otel veya cihaz bekleniyorsa saha kısmı bekler. |
| R3-FINAL / PİLOT-ÇIKIŞ | Aynı kapanış içinde gerçek vardiyaları gözle, yetkiliyle sonuçları değerlendir. | Yeterli gözlem + kabul → R4. Veri azsa uzat. Akış aksıyorsa ilgili adımı düzeltip tekrar gözle. | R3.Y3.A2 kararı ve ilgili asıl görev. |
| R4-FINAL / TİCARİ KABUL | Bağımsız ikinci otel kurulumu, teklif → hizmet hakkı → yenileme/iptal → veri teslimi, destek olayı, kurtarma ve canlı sürüm kontrolü. | Teknik kabul ve işletme onayından sonra satışa hazır. Gerçek dağıtım görülürse “yayımlandı”, gerçek ödeme teyidi varsa “ilk ücretli otel” işaretlenir. | Kurulum R4.Y1, tahsilat R4.Y2, işletim/yayın R4.Y3. |

**Saha sırası.** R3.Y2.A2.G1–G3 ve R3.Y3.A2.G1–G3 saha icrası ve karar işleridir. FAST aşamasında plan ve gerekli ürün davranışları hazırlanır. Gerçek kullanım R3-FINAL’ın giriş ve çıkış bölümleri arasında yürür. R4.Y1.A1.G3’ün bağımsız kurulum provası ve R4.Y3.A2’nin yayın kontrolleri R4-FINAL’da icra edilir. Bu yerleşim ikinci bir paket başı test döngüsü yaratmaz.

**Pilotun ölçüm kartı.** Pilot başlamadan önce otel yetkilisiyle gözlem dönemi, kapsanan vardiyalar, yeterli örnek ve beklenen hizmet hedefi yazılır. Örneklem azsa hız veya kalite iddiası üretilmez.

| Ölçü | Hesap / yorum |
|---|---|
| Sisteme giriş | Pilot alanındaki kayıtlı talepler / aynı alanda tüm kanallardan gözlenen talepler. Payda güvenilir değilse yalnız kanal bazlı sayıları ver. |
| İlk üstlenme | Açılıştan ilk sahiplenmeye kadar geçen sürenin ortancası. Sahipsiz açık işlerin sayısı ve yaşı ayrıca gösterilir. |
| Zamanında çözüm | İlgili dönemde hedefi dolan, kapsam içindeki taleplerden hedefe kadar çözülenlerin payı. Süresi geçmiş açık işler de paydaya dahildir. |
| Yeniden açılma | Aynı itiraz penceresine sahip çözülen taleplerden yeniden açılanların payı. |
| Vardiya sürekliliği | Vardiya sonunda devredilmesi gereken açık işlerden yeni sorumlusu veya kuyruğu açıkça belirlenmiş olanların payı. |
| Ticari değer | Müdürün devam kararı, kabul edilen kapsam/fiyat, destek için harcanan süre ve ilk ödeme ayrı kayıtlardır. |

**Kabul kararı.** Oteller arası veri görünmesi, kayıt kaybı, iki personele aynı işin sahipliğinin verilmesi veya pilot verisinin kurtarılamaması ilgili sürümün ilerlemesini durdurur. Diğer eksikler için etkiyi, geçici karşılığı, sorumluyu ve hedef adımı yaz. Overall puan gerekmez. Aynı davranış üç farklı ekrandan bozuluyorsa üç yüzey düzeltmesi yerine ortak sözleşmenin sahibi olan göreve dön. Değişen sözleşmeye bağlı senaryoları da tekrar çalıştır.

## 9. Prompt üretim sözleşmesi

Bir promptun değeri satır sayısından çok, kod yazan oturumun tekrar ürün kararı vermek zorunda kaldığı noktaları azaltmasıdır. Her prompt aşağıdaki alanları doldurur.

| Alan | Yazılacak içerik |
|---|---|
| Adres ve başlangıç | Repo, dal, roadmap/yol/adım, gerçek başlangıç referansı veya HEAD’i bulma talimatı. |
| Kullanıcı ve sonuç | İşlemi kim, hangi ekrandan başlatır? Sonunda kim neyi görür? |
| Kapsam | Yalnız ilgili G görevleri, değişebilecek modüller ve korunacak ortak sözleşme. |
| Karar yolları | Normal akış, tekrar, eşzamanlı değişiklik, erişim sınırı ve işleme özgü hata davranışı. |
| Bağımlılık | Hangi önceki çıktı kullanılacak? Eksikse ne yapılacak? |
| Kontrol ve teslim | FAST teknik kontrolü, FINAL’a ayrılan davranış, commit/durum kuralı ve kısa çıktı. |

### 9.1 Roadmap planlayıcısı için kopyalanabilir prompt

```text
Tellboss 2.0 planlama oturumusun. Türkçe çalış.
Repo duayenalper/tellboss, dal v2. Hedef roadmap [R…].
Bu master plandaki ilgili roadmap’i, güncel ROADMAP satırlarını ve son FINAL kararını oku.
Mevcut HEAD ve ilgili sözleşmelerle planı uzlaştır. Ürün koduna dokunma.
Roadmap’in bütün adımlarını bağımlılık sırasına koy. Her adım için tek FAST promptu hazırla.
Her prompta tam R.Y.A.G kimliklerini, kullanıcı sonucunu, normal ve istisna yollarını,
teknik kontrolü ve FINAL senaryosunu ekle. Ortak kuralları referansla.
Koşullu dalı yalnız açılma şartı gerçekleştiyse dahil et.
Önce uygulanabilir ilk adımı belirt. Roadmap için tek FINAL promptu üret.
```

### 9.2 Uygulayıcı için kopyalanabilir FAST promptu

```text
Tellboss 2.0 — FAST. Repo duayenalper/tellboss, dal v2.
Aktif adım [R.Y.A], başlangıç [referans], önkoşullar [kimlikler].
README, AGENTS, ROADMAP’in ilgili satırı ve [ilgili sözleşme] üzerinden doğrudan uygula.
Kullanıcı sonucu [tek cümle]. Görevler [G1], [G2], [G3].
Normal yol […]. Alternatif yollar […]. Korunacak veri/API davranışı […].
Yalnız etkilenen paketin gerekli tip/derleme ve değiştiyse şema kontrolünü çalıştır.
Fonksiyonel doğrulamayı [R…-FINAL / senaryo] için işaretle.
Bir commit ve ROADMAP’te bir durum satırı bırak. Bu adımın sonunda dur.
En fazla 5 satır: adım/durum, teknik kontrol, FINAL’a kalan davranış, commit, varsa engel.
```

### 9.3 Doldurulmuş örnek — R1.Y4.A1

```text
Tellboss 2.0 / R1 / Personel kuyruğu / R1.Y4.A1 — FAST
duayenalper/tellboss:v2 üzerinde güncel HEAD’i al. R1.Y3.A1 ile R1.Y1.A2 uygulanmış olmalı.
Görevli telefonda kendi departmanının bekleyen işini görüp tek dokunuşla üstlenir.
G1: Kuyrukta oda, kategori, durum ve geçen süreyi göster. Otel ve bölüm kapsamını sunucuda uygula.
G2: Sahiplenmeyi tek atomik veritabanı işlemiyle yap. Sahiplik olayını aynı işlemde yaz.
G3: İlk sahip aynı kişiyse tekrar dokunuşta güncel başarılı sonucu getir.
Başka biri işi aldıysa güncel sorumluyu göster. Yetkisiz kullanıcıya kayıt ayrıntısı açma.
Çözüm ekranı R1.Y4.A2 kapsamındadır. Bu adımda API ve web tip/derleme kontrolünü,
şema değiştiyse Prisma doğrulamasını çalıştır. Eşzamanlı iki görevlinin davranışı R1-FINAL’da sınanacak.
Adımı commit et, bir satır güncelle, en fazla beş satırla bitir.
```

### 9.4 FINAL ve düzeltme promptları

```text
Tellboss 2.0 — [R…]-FINAL. İncelenen commit ve ortamı kaydet.
Haritanın bu roadmap’e ait kapanış senaryolarını normal kullanıcı girişlerinden çalıştır.
Kritik eski akışları yeniden doğrula. Veri gerektiren akışlar için gerçek PostgreSQL ve
sentetik oteller kullan. Saha adımlarında gerçek cihaz/otel kanıtını ayrı işaretle.
Her sorunu R.Y.A.G kimliğine bağla, kapsam içindekini düzelt ve etkilenen akışları tekrar çalıştır.
Tek özet ver: sürüm, senaryoların sonucu, düzeltilenler, açıklar, teknik/saha/yayın durumu
ve sonraki roadmap için GEÇ / DÜZELT / DIŞ KANIT BEKLİYOR kararı.
```

```text
Tellboss düzeltme paketi. Bulgu [kimlik], sahibi [R.Y.A.G], etkilenen sürüm [commit].
Beklenen […], gözlenen […], etkilenen akışlar […].
Sorunu görevin asıl sahibi olan katmanda düzelt. Aynı hatayı yakalayan dar bir regresyon
kontrolü bırak, etkilenen FINAL senaryolarını tekrarla ve kapanış kaydına sonucu yaz.
```

**Kullanıcının kısa komutları.** Ayrıntılı prompt hazır olduğunda “Aktif adımı FAST uygula” yeterlidir. “Sıradaki adımın promptunu ver” yalnız o adımı getirir. “R2-FINAL’ı çalıştır” toplu doğrulama ve stabilizasyonu başlatır. Planlama için örneğin Astra, uygulama için Sol seçilebilir. Model adı veya akıl yürütme seviyesi kabul koşulu değildir.

## 10. İlk yürütme sırası ve planın bakımı

1. İlk uygulama adresi **R0.Y1.A1**. Çıktısı, bir sayfalık pilot varsayımları ve iki örnek otel vakasıdır. Pilot belirlenmemişse sorular bekleyen saha doğrulaması olarak saklanır.
2. R0.Y1.A2 ürün sözleşmesini tamamla. R0.Y2.A1 altyapısını ve ardından R0.Y2.A2 veri/API sözleşmesini oluştur. R0.Y3.A1 ile R0.Y3.A2’yi bağla. R0-FINAL ilk doğrulanmış teknik başlangıcı verir.
3. Her yeni özellik talebini ilgili R.Y.A.G adresine bağla. Mevcut görevin davranışını değiştiriyorsa onu revize et. Başka ihtiyaçsa ayrı koşullu yol aç. Üzerine kurulmuş görevlerin etkisini ve ilk tekrar doğrulama tarihini kaydet.
4. Bir sonraki oturum için yeterli devir kaydı şudur: son commit, uygulanan son adım, teknik kontrol, açık engel, sıradaki adım ve bekleyen FINAL. Aynı bilgiyi farklı belgelerde çoğaltma.
5. R4 kapanışında üç ayrı sonucu tarih ve kanıtıyla yaz: **satışa hazır sürüm**, **canlı yayın**, **ilk ödeme/depozito**. Otel bulunamadıysa ürün teknik olarak ilerleyebilir; ticari doğrulama müşteriden kanıt gelene kadar açık kalır.

