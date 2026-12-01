# Tellboss 2.0 güvenlik ve veri görünürlüğü

Bu belge otellerin, personelin ve misafirlerin erişim sınırları için planlanan davranışı tanımlar. Uygulama ve doğrulama durumu [ROADMAP](../ROADMAP.md) üzerinden izlenir.

## Kimin adına işlem yapılıyor?

| Bağlam | Sunucunun doğrulayacağı kapsam | İlgili adım |
|---|---|---|
| Oda QR'ı | Aktif karttan oteli ve odayı çöz. Geçersiz kartta otelin resepsiyona yönlendirme akışını göster. | R1.Y2.A2 |
| Misafir takibi | Süreli ve iptal edilebilir anahtarı tek talebe çöz. Sadece misafire açık durum ve açıklama alanlarını döndür. | R1.Y3.A2, R1.Y4.A2 |
| Personel | Doğrulanmış kimlik, seçili otelde aktif üyelik, rol ve bölüm yetkisini işlem anında denetle. Üyelik kaldırıldığında erişimi kapat ve açık işin sonraki sahibini tanımla. | R1.Y1.A1–A2, R2.Y1.A1 |
| Otel yöneticisi | Kendi otelinin yönetim, üyelik, rapor ve veri teslimi işlemlerini kapsama bağla. | R2.Y3.A2, R4.Y1.A2 |
| Tellboss desteği | Müşteri içeriğine erişim gerektiren bir destek işleminde yetki kapsamı, zaman sınırı ve işlem kaydı belirle. | R4.Y1.A2, R4.Y3.A1 |

Liste, tek kayıt, yazma, rapor, dışa aktarım ve arka plan işi aynı otel sınırını uygular. Otel, oda, talep, kuyruk ve personel arasındaki ilişkiyi sunucu ile veri katmanı birlikte korur. Takip görünümü, iç not ve personel detaylarından bağımsız bir yanıt sözleşmesi kullanır.

## Odaya özel QR anahtarı (R1.Y2.A2)

- QR, tahmin edilemeyen 32 bayt rastgele anahtarı yapılandırılmış misafir web origin'inin fragmentinde taşır. Fragment HTTP URL'sine/loglara gönderilmez; çözümleme POST gövdesiyle yapılır. Oda QR'ı bir giriş hesabı veya takip anahtarı değildir.
- API tekil anahtar özetinden iptal edilmemiş kartı ve aktif odayı çözer. Oda/otel bileşik yabancı anahtarından gelir; public cevap yalnız otel adı, oda etiketi, CREATE_REQUEST bağlamı ve R1.Y3.A1 ile aynı otelin aktif kategori kimliği/adı listesidir. Oda geçmişi, talep takip değeri, personel ve iç kimlikler verilmez. Tanınmayan, iptal edilmiş veya pasif oda kartında otel bilgisi vermeden resepsiyon yönergesi gösterilir.
- Yetkili yönetici işlemleri, aynı seçili aktif üyelik ve operations.manage otel sınırı içindedir. Tek aktif kart veritabanı kısmi benzersizlik kısıtıyla korunur. Önizleme/yeniden baskı salt okunur; gerek duyulan ham değer sunucu yapılandırma anahtarıyla AES-GCM şifreli saklanır ve yalnız yetkili baskıya çözülür. Yenileme eski kart iptali ve yeni kart oluşturmayı aynı DB işleminde yapar; oda pasifleştirmesi aktif kartı iptal eder. Anahtarlar loglanmaz.
- R1.Y3.A1 kayıt oluştururken [resolveRoomQr](../apps/api/src/room-qr-resolution.ts) işlevini aynı yazma transaction'ında yeniden çağırır; ekrandaki doğrulanmış bağlama tek başına güvenmez. R1.Y3.A2 tek-talep takip anahtarı farklı yaşam döngüsüdür, oda QR yenilemesi onu değiştirmez. Fiziksel baskı/telefon taraması R3-FINAL pilot girişinde doğrulanır.

## Üyeliksiz talep gönderimi (R1.Y3.A1)

- POST /guest/requests yalnız QR anahtarı, gönderim anahtarı, kategori, dil ve isteğe bağlı not alır; istemci otel/oda/hedef seçemez. QR iptal veya oda pasifse yeni kayıt veya önceki onay verilmez. Kategori aynı otelde aktif ve yönlendirme sonucu geçerli hedef olmalıdır.
- Tekillik oda/otel ve gönderim anahtarı özetiyle sağlanır; anahtar ve not URL'ye veya uygulama loguna yazılmaz. Belirsiz ağ hatasında form kilitlenerek aynı niyetle tekrar edilir. Public onay kayıt kabulü, açılış zamanı ve varsa geçerli tek-talep takip erişimini döndürür; iç talep kimliği, personel, hedef ve geçmiş dönmez.

## Personel kimliği ve oturumu (R1.Y1.A1)

- Hesap benzersiz normalize edilmiş e-postaya bağlıdır; parola yalnız ayrı rastgele salt ile scrypt özeti olarak saklanır. R0 sentetik demo kimlikleri giriş hesabı değildir.
- Web sunucusu süreli, rastgele oturum anahtarını HttpOnly, SameSite=Lax cookie'de taşır (üretimde Secure/HTTPS). API Bearer olarak alır, yalnız anahtar özetini saklar, her korunan çağrıda iptal ve süreyi denetler. Çıkış sunucuda iptal eder.
- Seçili otel kimliği erişim yetkisi değildir; aktif üyelik ve rol sunucuda çözülür. Davet oluşturma/yenileme yalnız seçili otelde aktif yönetici üyeliğine bağlıdır. Davet hedef e-posta, otel ve rolü taşır; mevcut hesapta parola doğrulanır. Anahtar özeti, süre ve tek kullanım ile kullanıcı/üyelik oluşturma aynı seri hale getirilebilir işlemde korunur.
- Davet bağlantısı yalnız yetkili oluşturma/yenileme yanıtında paylaşılır; fragment URL sunucuya gitmez. Anahtar ve parola loglanmaz. Harici teslim sağlayıcısı yok; ilk yerel yönetici yolu [README](../README.md#ilk-yerel-personel-yöneticisi) içinde. Ortak rol/işlem politikası aşağıdaki bölümde tanımlanır.

## Rol, sorgu kapsamı ve üyelik pasifleştirme (R1.Y1.A2)

- API'nin ortak politikası [staff-policy.ts](../apps/api/src/staff-policy.ts), [ürün rol matrisindeki](PRODUCT.md) otel, departman, kendi sorumluluğu ve sahipsiz iş sınırlarını ifade eder. Tanımsız işlem, pasif üyelik ve departman gerektiren işlemde boş kapsam reddedilir. Otel yöneticisi operasyonel üstlenme/çözme yetkisini kendiliğinden almaz; resepsiyonun üstlenme/çözme kapsamı resepsiyon kuyruğudur.
- Gerçek mevcut uçlar: personel oturumunun aktif üyelik çözümü ve otel seçimi, davet listeleme/oluşturma/yenileme, üyelik listeleme/pasifleştirme. Yönetim işlemleri aynı veritabanı işleminde seçili aktif yönetici üyeliğinden yetki ve otel filtresi üretir. Davet kabulü hedef e-posta/anahtar ve parola doğrulamasına bağlı ayrı bağlamdır; yönetici izni gerektirmez.
- Web, seçili üyelikten API'nin hesapladığı izinleri gösterir; otel değişiminde yeniden çözülür, eski yönetim sayfaları tazelenir. Son karar daima API'dedir. Başka otelin kaydı için kapsam dışı istekte yalnız hata kodu döner; kayıt veya personel içeriği dönmez. Liste/yenileme/pasifleştirme sorguları otel filtresini SQL düzeyinde uygular; parola/anahtar özeti liste alanı değildir.
- R1.Y2.A1 gerçek departman tanımlarını üyelikteki sabit departmentId ilişkisine bağlar; eski metin kapsamı korunur ancak iş yetkisi için kullanılmaz. Politika otel kimliği ve bu departman kimliğini birlikte şart koşar; eksik kapsamda iş verisi açılmaz. R1.Y4.A1–A2 talep kuyruğu/detay/işlem sorgularında aynı filtreyi uygular. Resepsiyon kuyruğu adıyla değil işaretli departman kimliğiyle, işin sahibi/durumu da ilgili sorgu koşuluyla sınırlandırılır. Operasyon tanımlarının liste/yazma işlemleri operations.manage izniyle aynı seçili üyelik/otel transaction sınırını kullanır; bileşik yabancı anahtar oteller arası ilişkiyi engeller. R1.Y4.A1 talep kuyruğu ve ilk üstlenmeyi uygular; rapor/dışa aktarım ilgili sonraki adımlara aittir.
- R2.Y3.A2 raporları ve R4.Y1.A2 veri teslimi/dışa aktarımı için aynı aktif üyelik, işlem ve otel/departman sorgu sınırı kullanılır. Filtreli liste, tek kayıt, değişiklik ve dışa aktarım aynı kapsamdan türetilir; çıktı üretildikten sonra tarayıcıda filtreleme yapılmaz. Arka plan dışa aktarımı teslim anında da yetkiyi doğrular.
- Üyelik pasifleştirme yalnız seçili otelde yöneticiye izinlidir; kendi yönetici üyeliğini pasifleştirme engellenir. R0 demo kullanıcıları gerçek personel listesine dahil edilmez. Üyelik satırı ve kullanıcı kimliği silinmez; diğer otellerdeki aktif üyelikler ve oturum korunur. Pasifleştirilen seçili otel sonraki korunan istekte geçersizdir; oturum yanıtında eski otel/rol/izin dönmez, yalnız erişim kaybı ve kalan aktif üyelikler bulunur. Kalan üyelik varsa otel seçimi, yoksa erişim bilgisi gösterilir.
- Request modeli R1.Y3.A1 ile açılış için vardır; R1.Y4.A1 ilk sahipliği uygular; aktarım R2 kapsamındadır. R1.Y4.A1–A2 pasif üyeliğin iş üstlenmesini/çözmesini engeller; R2.Y1.A1.G2–G3 açık işlerin yetkili vardiya sorumlusu tarafından yeni aktif sahip veya kuyruğa devrini ve devir olayını uygular. İlk açılış ve geçmiş sahip kimliği korunur; pasif üyeliğe yeni iş atanmaz.

## Pilot ve ticari kullanım

R3.Y1.A1 pilot ve staging ortamlarının gizli değerlerini ve dağıtım kimliğini ayırır. R3.Y1.A2 olay kayıtlarından hassas içeriği ayıklamayı, otel verisinin dışa aktarım/silme yolunu, yedekleme ve geri yükleme sorumluluğunu kapsar. Gerçek saklama süreleri, kurtarma hedefi ve yetkili kişiler pilot otel ile işletme kararına bağlanır. Otel kapanışında veri teslimi, erişimin kapatılması ve silme takvimi R4.Y1.A2'de izlenir.

## FINAL kanıtları

- **R1-FINAL** iki sentetik otelde üyelik kapsamını, iptal edilmiş oda QR'ını ve tek talebe ayrılmış misafir takibini doğrular.
- **R3-FINAL / PİLOT-GİRİŞ** seçilen pilot sürümüyle iki otelin ayrımını, gerçek telefonda basılı kart akışını ve açık işleri olan yedeğin boş ortama geri gelmesini teyit eder.
- **R4-FINAL** ikinci otelin bağımsız kurulumunu, müşteriye kendi verisinin teslimini ve hizmet kapanışını gözler. Oteller arası veri görünürlüğü veya kurtarılamayan pilot verisi ilgili sürümün kabulünü durdurur.

FAST aşamasında işlevsel kanıtlar ilgili FINAL'a kaydedilir. Kapanış kapsamları ve karar sahipleri [ana planda](MASTER-PLAN.md) tanımlanır.

### Talep takip erişimi (R1.Y3.A2)

- Bağımsız 32 bayt rastgele anahtarın özetiyle tek talep okunur; yeniden onay için AES-GCM şifreli değer ayrı talep/otel doğrulama bağlamıyla saklanır. QR anahtarıyla aynı amaç değildir. Fragment ve POST gövdesi kullanılır; anahtar veya tam bağlantı loglanmaz. Yanıt no-store ve takip sayfası no-referrer/noindex kullanır.
- Süre dolmuş, iptal edilmiş ve tanınmayan erişim aynı 404 ile hiçbir talep bilgisi vermez; geçici hata 503 ve yeniden deneme olarak ayrılır. Tekrar gönderim erişimi yenilemez. Yalnız aktif otel yöneticisinin requests.tracking.revoke izniyle bileşik otel/talep kapsamında iptal yapılır; oda QR yaşam döngüsünden bağımsızdır.

### İlk sahiplenme (R1.Y4.A1)

- R1.Y4.A1 liste ve üstlenme yetkisi aynı seçili aktif üyelikten hesaplanır. Departman filtresi ve resepsiyon işareti SQL sorgusuna girer; sahiplik koşulu atomik güncellemede uygulanır. Güncel sahip yalnız yetkili personel satırında görünür. Misafir takip projeksiyonunda IN_PROGRESS eklenir, aktör/sorumlu veya olay ayrıntısı eklenmez.

### Çözüm kaydı (R1.Y4.A2)

- Yetkili talep detayı aynı otel/departman okuma filtresini uygular. Çözüm işlemi yalnız aktif, ilgili kapsamda işlem yetkisi olan güncel sorumlunun IN_PROGRESS kaydına uygulanır. Tekrar okuması aynı sahiplik sınırındadır. Misafire açık zorunlu mesaj ile isteğe bağlı iç not ayrı alanlardadır; takip API'si kategori, durum, son güncelleme ve guestMessage alanlarını açıkça seçer. İç not, açılış açıklaması, personel/olay bilgisi veya takip anahtarı bu yanıtta yoktur.

### Yönlendirme ve yeniden atama (R2.Y1.A1)

- Yalnız aktif vardiya sorumlusu, seçili otelde ve açık/işlemde talepte route/reassign yapabilir. Yeni departman etkin olmalı; hedef üye aynı otelde aktif, hedef kuyrukta mevcut iş çözme yetkisine sahip olmalı. Yöneticiye veya başka role yeni operasyon yetkisi verilmez. Olay ve sahiplik tek transaction, sürüm ve işlem anahtarıyla korunur. Gerekçe ve personel geçmişi yalnız yetki kapsamındaki personel detayında bulunur; misafir API projeksiyonu değişmez. Saha devir yetkisi ve vardiya saatleri teyidi bekler.

### Bekleme ve misafir kararı (R2.Y1.A2)

- Bekleme/sürdürme mevcut own-work izinleriyle ve güncel sürümle çalışır; sahiplik aktarılmaz. Yönetici kapanış ayarını yalnız kendi aktif otelinde yapar. Misafir eylemi her istekte geçerli, iptal edilmemiş takip anahtarından tek talebi çözer, karar sürümü/durum/son tarihi denetler. Sadece açık durum ve mesaj, karar sürümü/izinli eylemler ve son tarih public; iç gerekçe, not ve personel kimlikleri gizlidir. Yeni bağlı takip yalnız açık yeni kayıt eyleminde döner. Otomatik kapanış sunucu zamanı ve koşullu transaction ile aynı yarış sınırındadır.

- R2.Y2.A1 hedef/saat dilimi ayarı yalnız operations.manage ile seçili aktif otel yöneticisine açık. Kategori ilişkisi otel bileşik anahtarına bağlı; yeni talep hedefi misafir girdisinden değil sunucu politikasıyla sabitlenir. Süre bilgisi mevcut yetkili personel kuyruk/detay kapsamı içinde, misafir takipte yalnız otel saat dilimi eklenir.

- R2.Y2.A2 kutu liste/okundu işlemi seçili aktif otel üyeliği, alıcı ve ortak talep okuma kapsamıyla SQL düzeyinde filtrelenir. Teslim anında yeni kuyruk/sorumlu ve aktif üyelik yeniden çözümlenir; bildirim yalnız yetkili detay bağlantısı taşır. Yönetici/vardiya sorumlusu kendi otelindeki teslim izlemeyi görür. Misafire bildirim içeriği, personel veya olay ayrıntısı verilmez.

- R2.Y3.A1 oda adına açılış yalnız requests.openReception ve seçili aktif otelde geçerlidir; oda/kategori sunucuda aynı otel ve aktiflik doğrulanır. Kaydı açan personel oturumdan gelir. Takip bağlantısı açık paylaşım işlemiyle yalnız kaydı açan aktif resepsiyon üyesine verilir. Kuyruk filtreleri mevcut server-side otel/departman kapsamındaki satırlardan türetilir.


R4.Y1.A1 otel oluşturma bir işletim shell komutudur; otel yöneticisinin API oturumu platform çapında otel oluşturma yetkisi vermez. İlk yönetici daveti hedef e-posta ve yeni otelle sınırlıdır; işletmeci denetim kimliği yeni otel üyeliğine dönüşmez. Davet anahtarı yalnız özel 0600 çıktı dosyasında, repodan ve loglardan ayrı tutulur. Ayrıntılar [otel kurulumunda](HOTEL-SETUP.md).

R4.Y1.A2 erişimin sona ermesi seçili otel üyeliği ve QR/takip çözümlemesinde sunucuda denetlenir; geçerli başka otel üyeliği korunur. Kapanış ve ayrı defter uzlaştırması [müşteri ayrılışı](HOTEL-OFFBOARDING.md) içinde tanımlıdır.

R4.Y2.A1 ticari teklifler otel oturumuna bağlı olmayan özel rastgele bağlantı ve hedef e-posta ile sınırlıdır. İşletmeci shell erişimi ticari kayıtları yönetir; iç maliyet ve alıcı listesi açık API’ye çıkmaz. [Teklif sözleşmesi](COMMERCIAL-OFFER.md).

R4.Y2.A2 ödeme referansı ve teyit aktörü yalnız yetkili işletim alanında tutulur. Otel yönetim görünümü seçili otelin özet ödeme/hizmet durumuyla sınırlıdır; açık teklif API'sine tahsilat ve iç maliyet eklenmez. [Manuel tahsilat](MANUAL-BILLING.md).

R4.Y3.A1 destek kayıtları seçili otelin yönetici yetkisiyle sınırlıdır; işletmeci iç notu, işlem anahtarları ve denetim kimliği müşteri API yanıtında seçilmez. [Destek operasyonu](SUPPORT-OPERATIONS.md).
