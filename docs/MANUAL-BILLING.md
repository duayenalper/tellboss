# Abonelik ve manuel tahsilat · R4.Y2.A2

Teklif kabulü, sözleşme, ödeme teyidi ve ücretli hizmet hakkı ayrı kayıtlardır. Kabul tek başına otel açmaz, ödeme veya hizmet hakkı oluşturmaz. Yetkili işletmeci [otel kurulumunu](HOTEL-SETUP.md) kullanarak mevcut gerçek otel kimliğini belirler; otel adından otomatik eşleme yapılmaz. Bir kabul edilmiş teklif sürümü yalnız bir otele bağlanır, tekrar aynı ilişkiyi döndürür. Bedeller, para birimi ve dönem etiketi kabul edilmiş sürümden sabitlenir. Revize fiyat için yeni kabul edilmiş sürüm gerekir.

## İşletmeci komutları

Migration ve API build sonrası, doğru ortamın yetkili shell'inde mevcut commercial:manage denetim aktörü ile:

```sh
pnpm commercial:manage -- bind ACCEPTED_OFFER_ID operator@example.invalid /tmp/private/bind.json
pnpm commercial:manage -- period AGREEMENT_ID operator@example.invalid /tmp/private/period.json
pnpm commercial:manage -- payment PERIOD_ID operator@example.invalid /tmp/private/payment.json
pnpm commercial:manage -- billing HOTEL_ID operator@example.invalid
pnpm commercial:manage -- cancel PERIOD_ID operator@example.invalid
```

Özel JSON dosyaları repo dışında tutulur. Bind girdisi `hotelId` açık kimliğidir. Period girdileri `startsAt`, `endsAt`, `dueAt` açık UTC ISO tarih-saatleridir; kabul edilmiş serbest metin dönem etiketinin gerçek takvim karşılığı işletmeci tarafından doğrulanır, sistem ay/gün sayısı uydurmaz. Eksik tarih girilmeden dönem oluşmaz; bağlanmış teklif yönetim ekranında teyit ve tarih bekliyor görünür. Dönem [başlangıç, bitiş) aralığıdır. İlk kabul edilmiş anlaşmanın ilk dönemi kabul edilen kurulum bedelini içerir, aynı anlaşmanın yenilemesinde kurulum 0; yeni kabul edilmiş anlaşmada yalnız o sürümün kurulum koşulu geçerlidir.

Payment girdileri `reference` (yinelemelerde aynı olan benzersiz tahsilat referansı), `amount` (ondalık metin), `currency` (üç harf), `receivedAt` (gerçekleşmiş UTC tarih). Beklenen bedel = dönemsel bedel + o dönemde varsa tek seferlik kurulum bedeli. Başka para birimi veya eksik/fazla tutar REVIEW olarak kaydedilir, tam dönem hakkı açmaz. Parçalı tahsilatları otomatik toplama, yanlış teyidi silme veya yeni sahte referans üretme yoktur; uyuşmazlıklar işletme incelemesindedir. Aynı referans aynı içerikle önceki teyidi döndürür, farklı veriyle reddedilir. Bir dönemde yalnız tek CONFIRMED kaydı DB kuralıyla mümkündür. Teyit ve dönemin activatedAt kaydı aynı seri işlemdedir. Dönem tarihi sabittir; geç tahsilat fazladan süre yaratmaz. Teyit edilmiş gelecek dönem başlangıcından önce veya bitişinden sonra aktif hak sayılmaz.

Yenileme önceki teyitli ve iptal edilmemiş dönemin tam bitişinde başlayan bir sonraki döneme bağlanır. Aynı başlangıç ve girdiler tekrarlandığında aynı dönem dönmelidir; örtüşme ve atlama reddedilir. Vadesi geçmiş sonraki dönem, mevcut yürürlükteki hakkı değiştirmez. Otomatik ek süre, askıya alma ve ödeme sağlayıcısı yoktur. Operasyon erişimi R4.Y1.A2 otel durumundan ayrı kalır; ücretli hak var/yok bilgisi ticari karara sunulur.

## Yönetim görünümü ve dönem sonu

R5 ile Otel Ayarları → Ödeme, yenileme ve iptal alanından dönem bazlı ödeme geçmişi (tutar, para birimi, tarih, durum) görülür. Yönetici gerekçeli ödeme inceleme veya son teyitli dönem için yenileme isteği kaydedebilir; aynı dönem/işlem tekrarı yeni olay üretmez. İşletmeci `commercial:manage -- billing` çıktısındaki istekleri ve mevcut tahsilat/dönem komutlarını kullanır. İstek tek başına ödeme, dönem veya hizmet hakkı oluşturmaz; iç referanslar ve maliyet otel ekranına girmez.

Otel yöneticisi /staff/hotel-management üzerinde yalnız kendi otelinin kabul sürümü, tutarları, dönem başlangıç/bitişi, vadesi, ödeme durumu ve aktif hizmet hakkını görür. İç referanslar, işletmeci bilgileri ve maliyet müşteri yanıtlarında yoktur. Shell `billing` komutu ayrıca teklif kimliği/bağlayan aktör ve ödeme referansı, tutar, tarih, teyit aktörü ve inceleme nedenini işletmeciye gösterir. Dönem sonu iptalini son teyitli dönem için ister; tekrar aynı tarihi döndürür. Daha sonraki dönem zaten varsa işletmeciyle ele alınmadan iptal uygulanmaz. İptal edilen son dönemin bitişine kadar teyitli hak sürer; yeni dönem açılamaz. Otel kapanışı, veri teslimi veya kalıcı silme tetiklenmez. Gerçek hizmet hakkı politikası, gecikme, kısmi ödeme, iade ve iptal koşullarının işletme onayı beklenir.

**R4-FINAL:** Sentetik Otel B kabul edilmiş teklif ödeme bekler; yanlış para birimi teyidi hakkı açmaz. Geçerli ödeme iki kez teyit edilince tek ödeme/tek dönem; yenileme yalnız sonraki dönemi açar; dönem sonu iptali verileri silmez. A erişimi etkilenmez. Önceki R4.Y1.A2 provasında kapatılan B tekrar açılmadan temiz izole B ile kabul yapılır. Otomatik ödeme X3.Y1.A1 koşullu yoldur.
