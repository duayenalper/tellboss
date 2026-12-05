# İlk ticari teklif · R4.Y2.A1

## Hizmet ve hedef müşteri

Resepsiyonu ve departmanları ayrı çalışan bağımsız otel. Misafir QR ile, resepsiyon telefonla talep açar. Görevli sahiplenir, açık iş vardiyada devredilir; yönetici açık/geciken iş ve dağılımı görür. Kurulum oda/departman aktarımları, QR ve davetleri kapsayabilir; kapsam ve destek şartları teklif sürümünde belirlenir. Pilot tasarruf, çözüm hızı, müşteri referansı veya hizmet garantisi iddia edilmez.

Ticari yüzey /commercial, demo /commercial/demo, yetkili teklif /commercial/offer (özel anahtar fragmenti). Demo yalnız otel adı, ilgili yetkili adı ve iş e-postası alır; hesap veya ödeme oluşturmaz. API /commercial/demo, /commercial/offer, /commercial/accept (POST). Geçerli rastgele teklif bağlantısı özel yetki kanalıdır; alıcı bağlantıyı güvenli kanaldan almalı ve kabulde belirtilen iş e-postasını ve yetkili onayını vermelidir. Herkese açık teklif listesi yoktur; anahtar özeti DB'de, anahtar özel dosyada tutulur. Gerçek e-posta gönderimi yoktur.

## İşletmeci işlemleri

Yetkili işletmeci doğru ortamın shell erişimini kullanır; mevcut otel yönetimi denetim kimliği yalnız aktörü tanımlar, otel yöneticisine platform yetkisi vermez. Repo kökünde migration ve API build sonrası, örnek:

```sh
pnpm commercial:manage -- leads - operator@example.invalid
pnpm commercial:manage -- draft DEMO_ID operator@example.invalid /tmp/private/terms.json
pnpm commercial:manage -- show OFFER_ID operator@example.invalid
# Kurulu otele sunulacak taslak için (özel target.json: {"hotelId":"..."})
pnpm commercial:manage -- target OFFER_ID operator@example.invalid /tmp/private/target.json
pnpm commercial:manage -- publish OFFER_ID operator@example.invalid /tmp/private/offer-key.json
pnpm commercial:manage -- withdraw OFFER_ID operator@example.invalid
```

Dizin repo dışında, özel ve erişimi sınırlı olmalı. İlk taslakta alanlar eksik olabilir; tekrar draft aynı açık taslağı düzenler. Tüm alanlar tamamlanmadan publish reddedilir. Sunulmuş içeriği değiştirmek yerine draft ile bir üst sürüm aç; yeni sürüm sunulduğunda önceki henüz kabul edilmemiş teklif SUPERSEDED olur. Geri çekilmiş ve süresi geçmiş teklifler kabul edilemez. Aynı kabulün tekrarı ilk kabul tarihini ve sürümünü döndürür. Kabul edilmiş içerik ve kabul eden isim/e-posta, sürüm ve tarih korunur. Publish yalnız özel 0600 anahtar dosyası oluşturur; kayıp anahtarda geri çek ve yeni sürüm oluştur. İşletmeci doğrulanmış alıcıya `/commercial/offer#<özel-anahtar>` bağlantısını güvenli yolla verir; bu adım dış gönderim yapmaz.

Tam sunum alanları (gerçek tutarlar ve koşullar işletme kararıdır):

| Alan | İçerik |
|---|---|
| scope, installation | Dahil hizmet ve kurulum kapsamı |
| supportChannel, supportHours | Destek kanalı ve saatleri |
| period, unit | Dönem ve ücretlendirme birimi |
| setupAmount, recurringAmount | Ayrı kurulum ve dönemsel bedel, ondalık metin |
| currency | Üç harfli para birimi kodu |
| validUntil | Gelecek UTC tarih-saat (ISO 8601, Z) |

R5 ile taslak teklif işletmeci tarafından açık otel kimliğine bağlanabilir; demo alıcısının o otelde aktif yönetici olması gerekir. Sunulan sürüm yalnız bu alıcıya Otel Ayarları → Teklif ve abonelik alanında görünür ve güncel oturumla kabul edilir. Kabul edilmiş sürümler aynı otelin yönetici görünümünde korunur; hedeflenmemiş eski teklifler mevcut özel bağlantı yolunu kullanır. Hedef ve fiyat sonradan değiştirilmez; yeni sürüm gerekir. Ödeme, abonelik, hizmet hakkı ve otel aktivasyonu bu pakette oluşmaz. Fiyatlar, para birimi, destek saatleri, SLA şartları ve paket süresi işletme sahibinden alınır; test değerleri satış varsayılanı değildir.

## İç maliyet

`pnpm commercial:manage -- cost OTEL_ID operator@example.invalid /tmp/private/cost.json` ile otel ve dönem başına kayıt; `costs OTEL_ID` ile yalnız işletmeci okur. JSON: period, currency ve hosting/support/installation nesneleri; her birinde quality (MEASURED/ESTIMATED/UNKNOWN), unit, biliniyorsa value ondalık metni. Örnek olarak destek birimi saat/ay, kurulum saat, barındırma para birimi/ay olabilir. UNKNOWN değeri DB'de null; sıfır varsayılmaz. Müşteri teklif API'si maliyet verisine erişmez.

R4-FINAL: sentetik demo → tam teklif v1 → fiyat revizyonu v2 → eski teklif reddi → v2 bir kez kabul, tekrar aynı kayıt → ödeme/hizmet hakkı/otel aktivasyonu yok.
