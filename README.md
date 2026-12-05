# Tellboss 2.0

Tellboss, otel misafirinin isteğini ilgili departmana ulaştırır ve vardiya değiştiğinde açık işin kime devredildiğini görünür kılar. Oda QR’ından açılan havlu talebi ile resepsiyonun telefonla aldığı klima arızası aynı operasyon kuyruğunda izlenecektir.

**Çalışma dalı** `v2`. Bu dalda ürün sözleşmeleri ve yürütülebilir iş planı bulunur. Yerel geliştirme çalışma alanı pnpm ile yönetilir. Eski sürümün kodu ve Git geçmişi [Tellboss v1 arşiv dalında](https://github.com/duayenalper/tellboss/tree/archive/tellboss-v1) bulunur.

## Yerel geliştirme

### Önkoşullar

- Node.js 24.x (kök `engines`: `>=24 <25`), pnpm 11.25.0 (kök `packageManager`).
- Docker Engine veya Docker Desktop çalışır durumda ve Docker Compose v2 (`up --wait` destekli).
- Yerel portlar 3000 (web), 3001 (API) ve 5432 (PostgreSQL) boş olmalı.

### İlk kurulum (bir kez)

Temiz checkout'ta repo kökünden:

```sh
node --version
npm install --global pnpm@11.25.0
pnpm --version
pnpm install --frozen-lockfile
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm room-qr:key
pnpm db:start
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

pnpm zaten doğru sürümde kuruluysa global kurulum gerekmez. Örnek değerler yalnız yerel geliştirme içindir. Ortam dosyaları Git'e eklenmez. Mevcut checkout'ta ortam dosyalarını üzerine yazmadan yeni örnek değişkenleri ekleyin ve veritabanı komutlarını çalıştırın. Migration mevcut volume'u silmeden uygulanır; seed yalnız sabit sentetik kimlikleri ekler ve tekrarında kayıtları çoğaltmaz. Şema sıfırlama gerekmez.

### Günlük başlangıç ve durdurma

```sh
pnpm dev
```

Komut Docker erişimini kontrol eder, PostgreSQL'i başlatır, sağlık kontrolü hazır olana kadar bekler ve API ile web'i birlikte çalıştırır. Uygulama süreçlerinden biri hata ile sonlanırsa diğer süreç de durdurulur ve kök komut hata kodu döndürür. Docker kapalıysa önce Docker'ı başlatın. PostgreSQL başlamazsa `docker compose logs postgres` ile inceleyin.

| Hizmet | Yerel adres / kontrol |
|---|---|
| Web | http://localhost:3000 |
| Misafir QR / takip örneği | http://localhost:3000/demo/guest |
| Vardiya kuyruğu / devir örneği | http://localhost:3000/demo/shift |
| Personel girişi | http://localhost:3000/staff/login |
| Personel alanı / otel seçimi | http://localhost:3000/staff |
| Gerçek iş kuyruğu | http://localhost:3000/staff/requests |
| Personel bildirim kutusu | http://localhost:3000/staff/notifications |
| Talep detayı ve çözüm | Kuyruk satırından `/staff/requests/[requestId]` |
| Yönetici davetleri | http://localhost:3000/staff/invitations |
| Yönetici personel üyelikleri | http://localhost:3000/staff/memberships |
| Yönetici operasyon tanımları | http://localhost:3000/staff/operations |
| Oda QR kartı | Operasyon ekranındaki oda satırından `/staff/operations/rooms/[roomId]/qr` |
| Misafir oda açılışı ve talep formu | `/guest/room` (basılı kartın taşıdığı anahtar fragmenti ile) |
| Misafir talep API | `POST /guest/requests` (API sunucusunda) |
| Misafir takip | `/guest/track` (talep onayındaki ayrı fragment ile) · `POST /guest/tracking` |
| Davet kabulü | http://localhost:3000/staff/invite (yöneticinin paylaştığı fragment ile) |
| API | http://127.0.0.1:3001/health |
| OpenAPI | http://127.0.0.1:3001/openapi.json |
| Yerel otel örneği | http://127.0.0.1:3001/demo/hotels/demo-hotel-a |
| PostgreSQL | 127.0.0.1:5432; `docker compose ps` |

Web, sağlık uç noktasını sunucu tarafından çağırır. API yanıt vermiyorsa bunu gösterir. Sağlık yanıtı yalnız API'nin HTTP isteğine cevap verdiğini bildirir; sağlık uç noktası veritabanı bağlantısını test etmez. Web ayrıca üyelik kapsamlı ayrı örnek sorgusundan otel adını gösterir; erişim veya bağlantı hatasında otel adı gösterilmez.

İki ekran örneğine ana geliştirme ekranından da ulaşılır. Yalnız geliştirme modunda erişilebilirler; ayrıca gerçek otel sorgusundan bağımsız sentetik ekran verisi kullanırlar. Gönderme, takip, gündelik kuyruk ve devir eylemleri yerel ekran durumuyla çalışır; yeniden yüklemede örnekler başa döner. Her ekrandaki “Örnek senaryolar” / “Örnek kuyruk durumları” bölümü hata, yeniden deneme, yüklenme ve boş durumları göstermek içindir. Gerçek QR, kalıcı kayıt ve personel erişimi sonraki paketlere aittir.

Durdurmak için `Ctrl+C` ile web ve API süreçlerini sonlandırın, ardından `pnpm dev:stop` ile PostgreSQL'i durdurun. Bu komut volume'u silmez; günlük kullanımda `docker compose down -v` kullanmayın.

### İlk yerel personel yöneticisi

Personel girişinden önce mevcut checkout'ta aşağıdaki ek kurulum adımlarını tamamlayın. Migration mevcut PostgreSQL verisini korur; R0 sentetik demo kullanıcıları personel hesabı değildir. İlk gerçek oturum örneği için **yalnız yerel geliştirme ortamında** iki sentetik otelde yönetici üyeliği olan ayrı bir hesap oluşturun:

```sh
pnpm db:start
pnpm db:generate
pnpm db:migrate
pnpm db:seed
# Bash: parola terminalde görünmez, komut geçmişine veya .env'ye yazılmaz.
read -rs -p 'Yerel yönetici parolası (12–128 karakter): ' STAFF_BOOTSTRAP_PASSWORD
printf '\n'
STAFF_BOOTSTRAP_PASSWORD="$STAFF_BOOTSTRAP_PASSWORD" pnpm staff:bootstrap
unset STAFF_BOOTSTRAP_PASSWORD
pnpm dev
```

`staff:bootstrap` yalnız localhost PostgreSQL, `NODE_ENV=development` ve `LOCAL_DEMO_ENABLED=true` ile çalışır. `local-admin@example.invalid` adresini ve seçtiğiniz parolayı kullanarak [personel girişini](http://localhost:3000/staff/login) açın. Var olan yerel yöneticinin parolası ve üyelikleri yeniden çalıştırmada değiştirilmez; R0 seed'i de ayrı kalır. Bu işlem üretim hesabı oluşturma yolu değildir.

1. Otel seçin; **Personel davetlerini yönet** ekranından adres ve rol seçerek davet oluşturun.
2. Harici e-posta servisi yoktur. Yalnız oluşturma/yenileme yanıtında görünen **Davet bağlantısını kopyala** veya bağlantı adresini kopyalama işlemiyle hedef personele güvenli kanaldan iletin. Davet 48 saat geçerli ve tek kullanımlıktır. Yenileme eski anahtarı iptal eder; kullanılmış davetin yenilenmesi engellenir.
3. Personel bağlantıyı açar, davet edilen e-postayı ve hesabının parolasını girer. Yeni kullanıcı ad ve parola belirler; mevcut kullanıcı aynı parolayla ikinci otel üyeliğini kabul eder. Sonra personel girişinden oturum açar.
4. Tek aktif üyelik otomatik seçilir; birden fazla ise otel seçim ekranı açılır. Seçili otelin adı, rolü ve varsa departman kapsamı üyelikten gelir. Aktif üyeliği olmayan hesabın otel verisi gösterilmez. Çıkış oturumu sunucuda iptal eder. Otel yöneticisi seçili oteldeki diğer personeli **Personel üyeliklerini yönet** ekranından pasifleştirebilir. Pasifleştirme hesabı veya diğer otel üyeliklerini silmez; kişinin sonraki korunan isteğinde eski otel erişimi kesilir. İzinler sunucuda seçili üyelikten hesaplanır.

Davet anahtarı bağlantının fragment kısmındadır; sunucu URL'sine gönderilmez ve repoya/loglara yazılmaz. Web sunucusu personel oturumunu HttpOnly cookie ile taşır; üretimde HTTPS gerekir. Departman personeli davetinde aynı otelin aktif departmanlarından seçim yapılır; eski kapsamlar migration ile sabit departman kimliğine bağlanmıştır.

### Operasyon tanımları

Yönetici davet kabulü sonrası girişten seçili otelin `/staff/settings` kurulum özetine ulaşır. Özet kayıtlı aktif oda/kategori, görev almaya yetkili üyelik ve bekleyen davetlerden hesaplanır; kuyruk ve resepsiyon yedeği ayrı görünür. Hedef süre ve vardiya ayarları isteğe bağlıdır. Yeni talepler yalnız aktif ve görevi görme/üstlenme/çözme yetkisi bulunan üyeliğin olduğu birincil departmana, yoksa uygun resepsiyon yedeğine gider. İki hedef de uygun değilse kategori yeni talep seçeneklerinden çıkar; mevcut kayıtlar ve kart anahtarı korunur. Departman personeli davetinde aktif bölüm seçimi zorunludur. Operasyon API'sindeki mevcut kayıt düzenleme ve resepsiyon yedeği atama işlemlerinde son GET yanıtındaki `revision` değeri `expectedRevision` olarak gönderilir. Değişen kayıt için 409 `OPERATION_CONFLICT` alınır; güncel kayıt okunmadan tekrar yazılmaz.

Yerel yönetici otel seçtikten sonra **Operasyon tanımlarını yönet** ekranında odaları, departmanları ve hizmet kategorilerini gerçek PostgreSQL kayıtları üzerinden oluşturur/düzenler/pasife alır. Kod/ad aynı otelde benzersizdir; pasif kayıtlar listede tutulur. Departman formunda aktif resepsiyon yedeği seçilir, kategori formunda birincil hedef seçilir. Kategori özeti etkin yönlendirmeyi gösterir; birincil hedef pasifse yedeğe düşer, geçerli yedek yoksa ayar uyarısı görünür. Tekrar seed, iki sentetik otelde 304 odası, Kat hizmetleri, Teknik servis, Resepsiyon ve örnek kategorileri ekler; mevcut adları, pasif durumları ve eşlemeleri değiştirmez. Oda QR kartı oda satırından açılır; aktif kart gerçek talep formuna götürür.

### Oda QR kartı

Otel Ayarları → Odalar ve QR → oda kartında misafir dili ve resepsiyon yönergesi düzenlenebilir; bunlar otel genelinde geçerlidir. Örnek kategori seçimi güncel birincil hedefi, resepsiyon yedeğini ve uygun aktif görevli sayısını gösterir; önizleme kayıt üretmez. Yazdırma ve yeniden yazdırma aynı anahtarı kullanır. Oda etiketi veya misafir ayarı değiştiğinde kart anahtarı korunur; eski fiziksel baskının metni değişmez, gerekirse yeniden yazdırılır.

Mevcut yerel kurulumda migration ve `pnpm room-qr:key` çalıştırın, API'yi yeniden başlatın. Komut yalnız yerel geliştirmede API'nin Git dışında tutulan `.env` dosyasına rastgele şifreleme anahtarı oluşturur; mevcut geçerli anahtarı değiştirmez. Üretimde `ROOM_QR_ENCRYPTION_KEY` güvenli yapılandırmadan sağlanır ve yedeklenir. Anahtarı değiştirmek mevcut baskıları yeniden üretilemez yapabilir; mevcut QR doğrulaması kayıtlı özet üzerinden çalışır.

`apps/web/.env.local` içindeki `GUEST_WEB_ORIGIN` basılı QR'ın web kök adresidir; web sunucusunu değişiklikten sonra yeniden başlatın. Yerel bilgisayarda `http://localhost:3000` uygundur. **Fiziksel telefonda localhost telefonun kendisidir.** Aynı yerel ağda erişilebilen geliştirme bilgisayarı adresini (ör. `http://192.168.1.10:3000`, gerçek LAN IP'nizi kullanın) veya yetkili HTTPS test adresini yapılandırın. Üretimde HTTPS origin gerekir. QR'ı ağdan erişilebildiğini doğrulamadan fiziksel baskıya vermeyin.

Yönetici oda satırından **Oda QR kartı / önizleme** açar. Aktif oda için kart oluşturabilir; önizleme, yenileme sayfası ve **Yeniden yazdır** aynı anahtarı kullanır. **QR’ı yenile** eski anahtarı hemen iptal edip yeni kart üretir; eski baskıyı kaldırın. **İptal et** kartı geçersiz kılar. Oda pasifleştirilirse kart da iptal edilir; yeniden etkinleştirmede yeni kart oluşturulur. Baskıda yalnız otel/oda, QR ve TR/EN yönerge yer alır. Misafir oturum açmadan yalnız doğrulanmış oda bağlamını görür; eski veya tanınmayan kartta resepsiyon yönergesi gösterilir. Misafir aktif kategori, TR/EN dil ve isteğe bağlı kısa açıklamayla gerçek talep açabilir; onaydan ayrı süreli takip bağlantısı alır.

### Misafir talebi

Oda kartından gerçek form açılır; yalnız aynı otelin etkin kategorileri listelenir. TR/EN seçilebilir, açıklama en fazla 500 karakterdir ve isteğe bağlıdır. Gönderim onayı gelmezse sayfayı yenilemeden **Yeniden dene** düğmesini kullanın; aynı kategori/dil/not ve gönderim anahtarı korunur. Onaydan sonra **Yeni bir talep aç** ayrı bir istektir. QR geçersizse veya etkin hedef yoksa başarı gösterilmez, resepsiyon yolu sunulur. Kayıt ve açılış olayı aynı veritabanı işleminde oluşur; takip erişimi de aynı işlemde kaydedilir.

### Misafir takip bağlantısı

Onay ekranındaki **Talebimi takip et**, yeni sekmede `/guest/track` sayfasını açar; anahtar URL fragmentinde taşınır. Bağlantıyı saklayın ve paylaşmayın. Tek talebin kategorisi, durumu, son güncellemesi ve varsa otelin misafire açık mesajı, oturumsuz `POST /guest/tracking` üzerinden okunur. Aynı gönderimin tekrarı geçerli bağlantıyı aynen verir; iptal/süre sonu veya eski migration öncesi kayıtta yeni bağlantı üretilmez. Teknik varsayılan 168 saattir (7 gün); bu bir hizmet hedefi veya pilot kararı değildir. `GUEST_TRACKING_TTL_HOURS` yeni kayıtlar için 1–8760 arası tam saat kabul eder. Oda QR yenileme/iptali takip erişimine dokunmaz. Yetkili otel yöneticisi aktif otelinde `POST /staff/requests/{requestId}/tracking/revoke` (Bearer oturumu, JSON hotelId) ile erişimi iptal edebilir; personel talep ekranı aşağıdaki iş kuyruğudur. Anahtar veya tam bağlantıyı loglamayın. Mevcut QR şifreleme kökü tekrar gönderimde takip anahtarını korumak için de kullanılır; yedekleyin.

### Personel iş kuyruğu

Personel otel seçtikten sonra **İş kuyruğunu aç** ile gerçek PostgreSQL taleplerini görür. Departman personeli kendi departmanını; resepsiyon, yönetici ve vardiya sorumlusu otel kapsamını okur. Resepsiyon yalnız işaretli resepsiyon kuyruğunu, departman görevlisi kendi kuyruğundaki açık sahipsiz işi üstlenebilir. `GET /staff/requests?hotelId=…` ve `POST /staff/requests/{requestId}/claim` (JSON hotelId) aktif üyeliği doğrular. Yanıt kaybında yeniden dokunmak ilk zamanı değiştirmez. Başka görevli önce üstlendiyse güncel sorumlu gösterilir. Misafir takip ekranı yenilendiğinde İŞLEMDE görünür; personel bilgisi dönmez.

### Talebi çözme

İş kuyruğundan **Talep detayını aç**. Kendi üstlendiği İŞLEMDE talepte görevli misafire açık zorunlu çözüm mesajı ve isteğe bağlı iç not girebilir (her biri en fazla 1000 karakter, misafirin dilinde çözüm yazılması önerilir). `GET /staff/requests/{requestId}?hotelId=…` yetkili detayı; `POST /staff/requests/{requestId}/resolve` (JSON hotelId, guestMessage, internalNote) atomik çözümü sağlar. Aynı içerikle yeniden deneme ilk zaman ve metinleri korur; farklı içerik 409 verir. Misafir takip bağlantısı aynı kalır ve yenilendiğinde ÇÖZÜLDÜ ile yalnız açık mesajı gösterir. İç not takip API'sinde bulunmaz; misafir onayı, itiraz ve kapanış R2'ye aittir.

### Yönlendirme ve yeniden atama

Vardiya sorumlusu **Talep detayını aç** ekranında açık/işlemde talebi aynı otelin aktif departmanına yönlendirebilir veya aynı aktif departmanda işi yetkili yeni görevliye devredebilir. Hedef ve sahiplik sonucu onaydan önce görünür; gerekçe zorunludur (en fazla 500 karakter). `POST /staff/requests/{requestId}/route` ve `POST /staff/requests/{requestId}/reassign` aynı otel üyeliği ile çalışır. İstek hedef, gerekçe, ekrandaki expectedVersion ve rastgele operationKey içerir; tekrar aynı kararı ikinci kez yazmaz, eski sürüm kararı güncel talebi döndürür. Yeni kuyrukta yeniden üstlenme ilk açılış/üstlenme zamanını değiştirmez. Detaydaki sahiplik geçmişi yalnız personele açıktır; takip anahtarı aynı kalır.

### Bekleme, itiraz ve kapanış

Yetkili departman görevlisi kendi işinde **Beklemeye al** ve **İşe devam et** eylemlerini kullanır. İç bekleme gerekçesi ile misafire açık mesaj ayrı ve zorunludur. Sahip korunur; bekleme başlangıç/bitiş olayları süre hesabına hazırdır. Vardiya sorumlusu bekleyen işi aynı yetkiyle devredebilir; uygun sahip yoksa yönlendirme beklemeyi bitirir.

Otel yöneticisi `/staff/operations` ekranındaki kapanış ayarında itiraz penceresini dakika olarak belirler veya boş bırakır. Ayar yoksa otomatik kapanış yoktur; geçerli takip bağlantısıyla misafir onayı ve itirazı mümkündür. Çözüldüğünde son tarih ve otomatik kapanış tercihi sabitlenir; sonraki ayar değişikliği önceki koşulları değiştirmez. Süre tanımlı ancak otomatik kapanış kapalıysa süreden sonra misafir onaylayabilir veya bağlı yeni talep açabilir; eski kayıt otomatik kapanmaz. API süreci başlangıçta ve her 30 saniyede otomatik kapanışı kayıtlı olarak etkin olan süresi dolmuş talepleri en çok 100 kayıtlık turda kapatır; misafir sayfası gerekli değildir. Bu teknik aralık hizmet hedefi değildir. API durduğunda işlem bir sonraki başlangıç/turda devam eder.

`/guest/track` üzerinden onay KAPALI, süre içindeki itiraz aynı kaydı AÇIK yapar; ilk açılış ve ilk üstlenme korunur, önceki çözüm olayı geçmiştedir. Süre dışında açık **Bağlantılı yeni talep aç** eylemi bir önceki kayıt başına en fazla bir bağlı talep ve ayrı takip oluşturur; geçersiz/eski takip erişimi resepsiyon yoluna gider. API: `POST /staff/requests/{requestId}/wait`, `/resume`, `POST /guest/tracking/action`, `GET/POST /staff/closure-policy`. Güncel karar sürümü yarışlarda önceki işlemi ezmez. Pilot süre kararı saha teyidi bekler.

### Hedef süre hesabı

Otel Ayarları → Ekip ve vardiyalar / Talep kuralları üzerinden yerel saat dilimi, günlük vardiya aralıkları (bitiş başlangıçtan önceyse ertesi gün) ve hâlen yetkili vardiya sorumlusu muhatabı kaydedilir. Vardiya planı yeni yetki/otomatik görev ataması oluşturmaz. Normal/yüksek öncelik kuralları bağımsız hazırlanabilir, yeni taleplerde etkin öncelik ayrıca seçilir. Kaydetmeden önce örnek süre hesabı ve yürürlük bilgisi görünür; mevcut taleplerin sabit hedefleri değişmez.

Yönetici `/staff/operations` içinde kategori için uygulanacak Normal/Yüksek önceliği, ilgili önceliğin isteğe bağlı ilk üstlenme/çözüm hedeflerini (dakika) ve beklemeyi çözüm saatinden çıkarma kuralını belirler. Her iki önceliğin ayarı ayrı saklanır; kategori seçili önceliğini yeni açılışta sunucu uygular. Misafir öncelik belirlemez. Otel saat dilimi IANA adıyla ayarlanır; UTC teknik varsayılandır, otel adına yerel saat veya hizmet hedefi varsayılmaz. `GET/POST /staff/timing-policy` yalnız otel yönetici kapsamındadır; itiraz penceresi ayrıdır.

Yeni QR veya bağlı talep açılışında hedefler ve bekleme kuralı sabitlenir. Eski kayıtlar yeni hedef almaz; hedef yoksa gerçekleşen süre ve **Hedef tanımlı değil** gösterilir. Kuyruk ve detayın timing alanı sunucudaki aynı olay hesabından gelir. İlk claim süresi bir kez durur; çözümde toplam geçen süre (ilk açılıştan son çözüm veya hesap anına), çalışma aralıklarının toplamı ve hedefe sayılan süre ayrıdır. Çözüldü ile itiraz arası misafir yanıtı beklenmesi çalışma süresine eklenmez; yeniden açılan talep yeni çalışma aralığı açar ama toplam hedef sayacı sıfırlanmaz. Bekleme aralıkları yalnız bir kez düşülür; beklemeyi sayan politikada düşülmez. Tam eşitlik hedef içindedir, hesap milisaniye bazındadır. Tarihler otelin saat diliminde gösterilir. Bildirim teslimi R2.Y2.A2 kapsamındadır.

### Bildirim teslimi ve gecikme

Personel `/staff/notifications` kutusundan ilgili talep detayına geçer. Açılış, yönlendirme, yeniden atama ve itirazla yeniden açma olayları PostgreSQL'de kalıcı kayıttan teslim işine dönüşür; işlem geri alınmışsa olay da yoktur. İşleyici API başlangıcında ve her 30 saniyede çalışır. Tek elle tetiklenen tur: `pnpm notifications:run` (migration uygulanmış PostgreSQL gerekir). Ayrı bir gönderim servisi veya cihaz bildirimi önkoşul değildir. Tekillik iş anahtarı ve kutudaki iş/alıcı çiftindedir. Kutu kaydı ile DELIVERED aynı transaction'dadır; okundu ayrı kaydedilir. Geçici hatada 30/60/120/240 saniyelik artan aralıklarla teknik en fazla beş deneme yapılır; kalıcı hata veya sınırda FAILED görünür. Uygun aktif alıcı yoksa teslim sayılmaz. Önceki kuyruk/sahip artık geçerli değilse bekleyen iş iptal edilir.

Sabitlenen hedefler ortak süre hesabıyla değerlendirilir. Tam eşik zamanındadır. Otel Ayarları → Gecikme ve bildirim kademelerinde birinci kademe alıcısı aktif vardiya sorumlusundan, ikinci kademe alıcısı aktif otel yöneticisinden seçilir. İlk hedef, ikinci ek eşik ve alıcılar yeni taleplerde sabitlenir; eksik kademe sessiz kalır. Önceki kayıtlar eski rol bazlı koşullarını korur. Gönderimden önce güncel şart ve üyelik tekrar denetlenir; gecikmesi sona eren kayıt geçmişte kalır, aktif listede görünmez. Öncelik, eşik, çözüm döngüsü ve alıcı tekilliği korunur. Yönetici/vardiya sorumlusu teslim durumunu/denemeyi/hata ve sonraki deneme zamanını izler; teslim kaydı gerçek saha alındı teyidi değildir. API: `GET /staff/notifications`, `POST /staff/notifications/{id}/read`, `GET/POST /staff/notification-policy`.

### Personelin günlük iş ekranı

`/staff/requests` üç görünümü aynı yetki kapsamındaki sunucu kayıtlarından üretir: **Bekleyen işler** (AÇIK/sahipsiz), **Benim işlerim** (güncel üyeye atanmış açık/işlemde/beklemede) ve **Geciken işler** (ortak süre hesabındaki henüz bitmemiş aşılmış hedef). Operasyonel BEKLEMEDE ayrı durumdur; bildirim tesliminden bağımsız gecikme görünür, çözülen iş eski uyarıyla aktif kalmaz. Vardiya sorumlusu mevcut açık işlerin sahibi/kuyruğu, bekleme gerekçesi ve son devir özetinden yetkili talep detayına gider. Otomatik vardiya çizelgesi/atama yoktur.

Resepsiyon görevlisi **Oda adına talep aç** (`/staff/requests/new`) ile aktif oda ve kategori, Telefon/Yüz yüze, dil ve isteğe bağlı açıklama seçer. Önizlemede oda ve kategori birlikte görünür. `GET/POST /staff/reception/requests` güncel resepsiyon üyeliği ile çalışır; sunucu ortak açılış, yönlendirme, hedef sabitleme, tekilleştirme ve takip üretimini kullanır. Yanıt kaybında aynı niyetle yeniden deneyin. Başarı gerçek detayı açar; kanal ve açan personel görünür. Açan aktif resepsiyon görevlisi detayda ayrı **Misafir takip bağlantısını al** eylemiyle geçerli bağlantıyı paylaşabilir (`GET /staff/reception/requests/{requestId}/receipt`). Oda QR veya misafir hesabı gerekmez.

### Yönetici görünümü

`/staff/manager` sadece aktif otel yöneticisine açıktır. Anlık açık ve geciken sayıları tüm günleri kapsar; seçilen günde açılan sayı otelin IANA saat dilimindeki yerel günün benzersiz talep kimlikleridir. Departman güncel hedef kuyruğudur; devir veya yeniden açılma yeni kimlik üretmez. Gecikme ortak hedef hesabından (bitmemiş aşılmış hedeflerden), bildirimden değil gelir. Oran gösterilmez. Sayaç bağlantısı `/staff/requests` içinde aynı otel/kişi, gün, departman ve değerlendirme anına bağlı 10 dakikalık kayıt fotoğrafından açılır; yeni işlem olsa bile seçilen kimlikler korunur, satır ayrıntıları günceldir. `POST /staff/manager/snapshot`, `GET /staff/manager/drilldown`. Süresi biten fotoğraf yenilenir. Misafir TR/EN tercihi yalnız dil olarak tarayıcıda ve bağlantı sorgusunda korunur; otel/misafir serbest metinleri çevrilmez.

### Ortam değerleri

| Dosya | Değişken | Okuyan / anlamı |
|---|---|---|
| Kök `.env` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Docker Compose / PostgreSQL ilk veri dizini kurulumu |
| Kök `.env` | `POSTGRES_PORT` | Docker Compose / yalnız yerel makineye yayınlanan port |
| `apps/api/.env` | `API_PORT` | NestJS / dinleme portu (varsayılan 3001) |
| `apps/api/.env` | `DATABASE_URL` | Prisma / PostgreSQL bağlantısı; API sorgusu, migration ve seed |
| `apps/api/.env` | `NODE_ENV`, `LOCAL_DEMO_ENABLED` | API / yalnız `development` ve `true` değerleri ile dev betiğinin açık süreç argümanı birlikte sağlanırsa sentetik kullanıcı etkinleşir |
| `apps/api/.env` | `ROOM_QR_ENCRYPTION_KEY` | API / 32 rastgele baytın 64 hex gösterimi; QR tekrar baskısı ve takip tekrar onayı için ayrı bağlamlı şifreleme, tarayıcıya aktarılmaz |
| `apps/api/.env` | `GUEST_TRACKING_TTL_HOURS` | API / yeni takip erişimi için teknik süre, varsayılan 168 saat |
| `apps/web/.env.local` | `GUEST_WEB_ORIGIN` | Next.js sunucusu / QR içindeki misafir web origin adresi |
| `apps/web/.env.local` | `API_URL` | Next.js sunucusu / sağlık ve üyelik kapsamlı otel sorgusu hedefi |

API veya PostgreSQL portunu değiştirirseniz diğer dosyadaki ilgili URL'yi de uyarlayın. Var olan PostgreSQL volume'unda ilk kurulum kullanıcı/parola değerlerini değiştirmek veritabanındaki hesapları otomatik değiştirmez. Veritabanı bilgisi web ortamına veya `NEXT_PUBLIC_*` alanına konmaz.

Sentetik kullanıcı A yalnız Sentetik Otel A'ya, kullanıcı B ise Sentetik Otel B'ye üyedir. Örnek API kullanıcısı A'yı sunucuda seçer; istemci yalnız istenen otel kimliğini gönderir. Aktif üyelik koşulu PostgreSQL sorgusunun parçasıdır. Üretimde `NODE_ENV=production`, `LOCAL_DEMO_ENABLED=false` kullanılmalı; normal `pnpm --filter @tellboss/api start` betiği demo argümanı vermez ve otel sorgusu 401 döndürür. Bu örnek gerçek kimlik doğrulama değildir (R1.Y1.A1).

### Komut rehberi (repo kökünden)

| Amaç | Komut | Gereken ortam |
|---|---|---|
| Günlük geliştirme | `pnpm dev` | İlk kurulum, Docker, boş 3000/3001/5432 portları |
| Güvenli durdurma | `Ctrl+C`, ardından `pnpm dev:stop` | Geliştirme süreçleri / Docker |
| Belge FAST kontrolü | `pnpm check:fast -- docs` | Git, Node.js, pnpm; DB gerekmez |
| Web veya API FAST kontrolü | `pnpm check:fast -- web` / `pnpm check:fast -- api` | Kilitli bağımlılık kurulumu; DB gerekmez |
| Yerel QR şifreleme anahtarı | `pnpm room-qr:key` | Yerel API .env dosyası, mevcut anahtar korunur |
| Bildirim işleyici (tek tur) | `pnpm notifications:run` | Migration uygulanmış PostgreSQL |
| Yönetici sayaç birim kontrolü | `pnpm --filter @tellboss/api test:manager` | Kilitli kurulum; DB gerekmez |
| Resepsiyon ve kuyruk birim kontrolü | `pnpm --filter @tellboss/api test:reception-queue` | Kilitli kurulum; DB gerekmez |
| Bildirim işleyici birim kontrolü | `pnpm --filter @tellboss/api test:notification-worker` | Kilitli kurulum; DB gerekmez |
| Hedef süre birim kontrolü | `pnpm --filter @tellboss/api test:request-timing` | Kilitli kurulum; DB gerekmez |
| Talep yaşam döngüsü birim kontrolü | `pnpm --filter @tellboss/api test:request-lifecycle` | Kilitli kurulum; DB gerekmez |
| Devir birim kontrolü | `pnpm --filter @tellboss/api test:request-handover` | Kilitli kurulum; DB gerekmez |
| Çözüm birim kontrolü | `pnpm --filter @tellboss/api test:request-resolution` | Kilitli kurulum; DB gerekmez |
| İş kuyruğu birim kontrolü | `pnpm --filter @tellboss/api test:request-queue` | Kilitli kurulum; DB gerekmez |
| Takip erişimi birim kontrolü | `pnpm --filter @tellboss/api test:request-tracking` | Kilitli kurulum; DB gerekmez |
| Talep açılışı birim kontrolü | `pnpm --filter @tellboss/api test:guest-request` | Kilitli kurulum; DB gerekmez |
| Oda QR birim kontrolü | `pnpm --filter @tellboss/api test:room-qr` | Kilitli kurulum; DB gerekmez |
| Yönlendirme birim kontrolü | `pnpm --filter @tellboss/api test:routing` | Kilitli kurulum; DB gerekmez |
| Personel izin politikası birim kontrolü | `pnpm --filter @tellboss/api test:policy` | Kilitli kurulum; DB gerekmez |
| Ortak sözleşme FAST kontrolü | `pnpm check:fast -- contracts` | Kilitli kurulum; iki tüketicinin tip kontrolü |
| Prisma şeması FAST kontrolü | `pnpm check:fast -- schema` | Kilitli kurulum; PostgreSQL çalışmak zorunda değil |
| Birden çok kapsam / CI | `pnpm check:fast -- docs web contracts schema` / `pnpm check:fast -- all` | Git ve kilitli kurulum |
| Yerel ilk personel yöneticisi | `pnpm staff:bootstrap` | Yerel migration/seed tamamlanmış, ilk oluşturma için terminalden parola |
| Sözleşme yeniden üretimi | `pnpm contracts:generate` | Kilitli kurulum |
| Sözleşme eşleşmesi | `pnpm contracts:check` | Kilitli kurulum |
| Çalışma alanı tip/derleme | `pnpm typecheck`, `pnpm build` | Kilitli kurulum, `pnpm db:generate` |
| R0-FINAL otomatik kontrolleri (ayrı oturum) | `pnpm check:final:r0` | Temiz commit; Linux/macOS/WSL, Git, pnpm, Docker, ağ erişimi ve boş 3000/3001/5432 portları |

FAST kapsamları birlikte verilebilir; aynı alt kontrol bir kez çalışır. API ve şema kontrolleri Prisma Client'ı yeniden üretir, ancak migration/seed çalıştırmaz ve PostgreSQL verisine yazmaz. Belge kontrolü yerel Markdown bağlantıları ile Git farkını denetler; CI fark tabanı `FAST_DIFF_BASE` ile verilir (varsayılan HEAD). İçerik doğruluğu insan tarafından değerlendirilir. Bilinmeyen kapsam veya alt komut hatası sıfırdan farklı kodla sonlanır.

Tek kaynak [OpenAPI belgesi](packages/contracts/openapi.json). NestJS belgeyi `/openapi.json` üzerinden yayımlar; API ve web yanıt tiplerini üretilmiş ortak paketten alır. Sözleşme değişikliğinde belge ve üretilen tipleri birlikte commit edin. Prisma şeması değiştiğinde yeni migration ekleyin; var olan migration'ı değiştirmeyin.

**CI ve R0-FINAL:** `v2` dalına push ve bu dala açılan ilgili PR'larda [FAST](.github/workflows/fast.yml) aynı FAST girişini çağırır. [R0-FINAL](.github/workflows/r0-final.yml) yalnız elle tetiklenir. Yerelde de aynı FINAL komutu doğrulanacak HEAD'i ikinci, geçici checkout'a alır; kilitli kurulum, şema/sözleşme/tip/derleme, ayrı PostgreSQL projesinde migration ve iki kez seed, API–web–DB zinciri ve iki ekranın erişimini kontrol eder. Yalnız kendi geçici Compose projesini ve volume'unu temizler; günlük geliştirme verisine dokunmaz. Tarayıcı/cihaz gözlemleri ve manuel kabul ölçütleri [test standardında](docs/TESTING.md#r0-final-kontrol-ayrımı) bulunur. Başarılı otomatik komut ROADMAP'i değiştirmez.

### Bağımsız otel kurulumu

Yetkili işletmeci için `pnpm hotel:setup` komutu, ilk yönetici daveti, varsayılan operasyon ve devam adımları [otel kurulum sözleşmesinde](docs/HOTEL-SETUP.md) belirtilir.

### Müşteri yönetimi ve ayrılış

Yetkili otel yönetimi /staff/hotel-management ve işletmeci `pnpm hotel:manage` işlemleri [ayrılış sözleşmesinde](docs/HOTEL-OFFBOARDING.md) belgelenir.

### Ticari teklif

Tanıtım, demo ve teklif sürümü ile işletmeci `pnpm commercial:manage` komutları [ticari teklif sözleşmesinde](docs/COMMERCIAL-OFFER.md) yer alır.

### Abonelik ve manuel tahsilat

Kabul edilmiş teklif bağlama, dönem, manuel teyit ve dönem sonu iptali [tahsilat sözleşmesinde](docs/MANUAL-BILLING.md) belgelenir.

### Destek ve müdahale

Otel yetkilisi /staff/hotel-management/support, işletmeci `pnpm hotel:manage -- support-list` ve ilgili destek komutları [operasyon sorumluluğunda](docs/SUPPORT-OPERATIONS.md) belgelenir.

### Staging ve pilot ortamı

Sürümlü Docker Compose dağıtımı, ayrı ortam dosyaları ve volume'lar, migration/geri dönüş adımları, /ready ve /version ile işletim uyarıları için [dağıtım sözleşmesini](docs/DEPLOYMENT.md) izle. Sentetik seed ve yerel yönetici bootstrap bu ortamlarda kapalıdır. Yalnız bağımsız sentetik telefon provası için [cihaz başlatma yordamı](docs/pilot/sinirli-kullanim.md#sentetik-cihaz-provası-gerçek-pilot-değildir) bulunur. Mevcut yerel geliştirme kurulumunu bu sürüme yükseltirken `pnpm db:start` ve `pnpm db:migrate` ile ek heartbeat tablosunu uygula; reset gerekmez.

## Bir oturum nasıl başlar?

[Çalışma kurallarını](AGENTS.md) oku, [ROADMAP](ROADMAP.md) içinden sıradaki adımı seç ve o adıma ait paket ile sözleşmeyi aç. Başlangıç paketi [R0.Y1.A1](docs/packets/R0.Y1.A1.md). “Sıradaki adımın promptunu ver” planlama çıktısı üretir. “Aktif adımı FAST uygula” geliştirmeyi başlatır. “R0-FINAL’ı çalıştır” ilgili roadmap’in bütünleşik kabulünü yürütür.

## Bir bilgiye nereden ulaşılır?

| Aradığın bilgi | Yetkili kayıt |
|---|---|
| Onaylanan ilk harita, görev tanımları, bağımlılıklar ve ilk kapsam | [Ana plan](docs/MASTER-PLAN.md) |
| Uygulanan adım, sonuç, koşullu yol ve kapanış durumu | [Canlı yol haritası](ROADMAP.md) |
| Otelin ihtiyacı, roller ve ürün sınırı | [Ürün](docs/PRODUCT.md) |
| Bileşen sınırları ve API | [Mimari](docs/ARCHITECTURE.md) |
| Kayıtlar, ilişkiler ve tutarlılık | [Veri modeli](docs/DATA-MODEL.md) |
| Otel izolasyonu, misafir bağlantısı ve erişim | [Güvenlik](docs/SECURITY.md) |
| Misafir, personel ve yönetici ekranlarında davranış | [Arayüz standardı](docs/DESIGN-SYSTEM.md) |
| Varsayımlar, tercihler ve yeniden değerlendirme koşulları | [Kararlar](docs/DECISIONS.md) |
| Paket yazma ve uygulama | [Promptlar](docs/PROMPTS.md) |
| Doğrulama senaryoları ve pilot ölçüleri | [Test standardı](docs/TESTING.md) |
| Kabul kararı ve hangi kanıtın yeterli olduğu | [Kalite ve kabul](docs/QUALITY-MODEL.md) |
| Bilinen ve ertelenen mühendislik sorunları | [Teknik borç](docs/TECHNICAL-DEBT.md) |
| Yeni oturuma devir | [Devir rehberi](docs/STATUS.md) |
| Gerçekleşen roadmap kapanışlarının kayıt biçimi | [Sonuç kayıtları](docs/results/README.md) |

Ana plan yayımlanan ilk sürümü korur. Değişen tasarım sahip belgede, değişikliğin nedeni karar kaydında, ilerleme ROADMAP’te tutulur. Bu belgeler kurulurken uygulama bileşenleri ve çalıştırma komutları ilgili geliştirme adımlarına bırakılmıştır.
