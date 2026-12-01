# Bağımsız otel kurulumu · R4.Y1.A1

Kurulum işletim yetkisine sahip kişi tarafından güvenli uygulama hostunda yürütülür; otel yöneticisinin web oturumu global otel açma izni vermez. İşletmeci zaten var olan aktif bir yönetici kimliğini denetim aktörü olarak belirtir; bu kimlik yeni otele üye yapılmaz. İlk yönetici ayrı, açıkça belirtilen hesap olmalıdır. Doğru ortamın DB bağlantısını doğrula; sentetik denemede yalnız izole cihaz/staging DB kullan.

Repo kökünden, kilitli kurulum ve migration sonrası:

```sh
pnpm db:generate
pnpm --filter @tellboss/api build
umask 077
mkdir -p /tmp/tellboss-setup-private
pnpm hotel:setup -- yeni-otel-prova "Sentetik Yeni Otel" yeni@example.invalid operator@example.invalid /tmp/tellboss-setup-private/ilk-davet.json
```

Gerçek ortamda güvenli işletim shell'inde aynı komut, yetkili ortam değişkenleri ve özel çıktı diziniyle çalıştırılır. Örnek e-postalar sentetiktir. Kurulum kimliği (3–80 küçük harf, sayı, tire) sabit operasyon referansıdır; aynı kimlik ve girdiler tekrar verilir. Farklı girdiler aynı kimlikle reddedilir. Otel, üç varsayılan departman, üç kategori, resepsiyon yedeği ve tek ilk yönetici daveti aynı veritabanı işleminde oluşur. Oda, üyelik (davet kabul edilmeden), talep, kişisel ayar veya süre hedefi kopyalanmaz. İlk otel verisine bağlı bir ilişki kurulmaz.

Çıktı `INVITE_PENDING`, `INVITE_EXPIRED` veya `ADMIN_ACCEPTED` durumunu ve kurulumun otel/davet kimliğini verir. İlk davet anahtarı yalnız repo dışında 0600 dosyaya yazılır. Yetkili işletmeci güvenli kanaldan doğru web kökü ve `/staff/invite#<davet-anahtarı>` bağlantısını yalnız hedef yöneticiye verir; ham anahtar veya link loga/repoya yazılmaz. Mevcut hesap aynı kimlikle kendi parolasını kullanır; yeni hesabı ilk davet kabulünde oluşturur.

## Devam ve yarım kalan iş

- SQL işlemi yarıda kesilirse tüm ilk oluşturma geri alınır. Aynı kurulum anahtarıyla tekrar çalıştır; ikinci otel veya davet oluşmaz.
- İlk davet dosyası kayıp veya süre dolmuşsa aynı komutu yeni özel dosya yolu ve son argüman `--reissue` ile çalıştır. Aynı davet satırı güncellenir, önceki anahtar geçersiz olur. Kabul edilmiş davet yenilenmez. Davet kabul edildiyse sonraki eylem /staff/login.
- Yönetici /staff/login ile seçili yeni otelini açar; /staff/operations/import üzerinden oda/departman CSV'sini [pilot kurulum kartındaki](pilot/kurulum.md) önizleme ve onay yoluyla aktarır. Aynı dosyanın yeniden aktarımı 0 yeni kayıt verir, mevcut kayıtları değiştirmez.
- Oda kartını /staff/operations/rooms/[roomId]/qr ekranından oluştur; aktif kart varsa yalnız yeniden yazdır. İlk otelin kartı bağımsız kalır. Talep kuyruğu boş başlamalı, ilk otelin personeli ve özel ayarları görünmemeli. Yönetici mevcut operasyon ekranından gerektiğinde hedef ve kategori eşleşmesini kendi oteli için ayarlar.

Bu teknik yol gerçek müşteri kabulü veya sözleşme/onay değildir. Bağımsız ikinci otel ve saha kabulü R4-FINAL'da ayrı kanıtlanır.


## FAST teknik prova · 1 Aralık 2026

Mevcut cihaz PostgreSQL'inde ayrı yeni kurulum kimliğiyle 3 departman/3 kategori, 0 oda/0 talep/0 üyelik ve 1 davet oluştu. Aynı kurulum tekrarında aynı otel/davet kimliği döndü. İlk tarayıcı denemesinde davet kabulü ve oturum açma geçti; çok satırlı CSV'de tarayıcı CRLF satır sonu yüzünden onay düğmesi görünmedi. Formun satır sonu normalizasyonu ve başarılı aktarım sonrası operasyon ekranı önbellek yenilemesi düzeltildi (R3.Y2.A1.G2). İlk deneme sentetik kayıt olarak korundu; ayrı temiz prova kimliğinde davet yenileme aynı davet ID'sini korudu, mevcut anahtarın yerine yeni anahtar yazıldı. Yeni davet normal web ekranında kabul edildi; aynı kurulum komutu ADMIN_ACCEPTED döndü. Yönetici 304 ve mevcut Kat hizmetleri satırını önizleyip 1 yeni oda, tekrarında 0 yeni kayıt aldı. Normal yönetici girişinden devam edilerek yeni oda kartı üretildi. Yeni 304 kartı yeni oteli, ilk PDF'den çözülen 304 kartı ilk oteli açtı. Son sayım yeni otelde 3 departman/3 kategori/1 oda/1 etkin QR/1 yönetici üyeliği/1 davet/0 talep; ilk otelin talep/takip zinciri tekrar çalıştı. Bu, gerçek müşteri veya fiziksel cihaz kabulü değildir.
