# Tellboss 2.0 · Yol haritası ve çalışma durumu

**İlerleme bu dosyada tutulur.** Her adımın G1–G3 işleri ve FINAL ölçütü [ana planda](docs/MASTER-PLAN.md) aynı kimlikle bulunur. Güncel uygulama kararları [karar kaydında](docs/DECISIONS.md) izlenir. Yeni oturumun başlangıç noktası [AGENTS.md](AGENTS.md).

**Sıradaki adım** R4.Y2.A2 · Abonelik ve tahsilat. [K07](docs/DECISIONS.md): R3 saha kabulünü ürün sahibi en sona erteledi; R4 teknik geliştirmesi devam eder. R3-FINAL DIŞ KANIT BEKLİYOR: fiziksel QR/telefon, gerçek yetkili kapsamı, dış uyarı alıcısı ve vardiya/karar teyidi açık; [saha kanıtı teslimi](docs/pilot/sinirli-kullanim.md).

**Tabloyu güncelleme.** Bir adımda üç görev tamamlanınca durum ve teknik kontrolü aynı satıra işle. Yalnız bir alt görev tamamlandıysa kimliğini not et, adımı açık tut. Kanıt olarak kodu içeren önceki commit veya aynı commit için Git geçmişinde bulunabilen benzersiz paket mesajı kullanılabilir. Sonraki adımı hazır önkoşullar arasından seç. Roadmap geçişleri aşağıdaki FINAL kararına bağlıdır. İlk adım değiştiğinde üstteki devir bilgisini aynı değişiklikte güncelle.

`PLANLANDI → UYGULANIYOR → UYGULANDI → DOĞRULANDI`. `BLOKE` satırına önkoşulu, `DÜZELTMEDE` satırına bulgu kimliğini yaz. Teknik, saha, yayın ve ödeme kanıtlarının anlamı [kabul standardında](docs/QUALITY-MODEL.md) tanımlıdır.

## R0 · Ürün ve mühendislik temeli

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R0.Y1.A1` | İlk otelin ihtiyacını tanımla | Başlangıç | DOĞRULANDI | İki vaka/ölçü ve varsayım içerik kontrolü geçti; saha teyidi açık. [R0-FINAL](docs/results/R0-FINAL.md). |
| `R0.Y1.A2` | İlk sürüm sözleşmesi | R0.Y1.A1 | DOĞRULANDI | Geçiş, aktör, görünür alan ve açık karar kontrolü geçti. [R0-FINAL](docs/results/R0-FINAL.md). |
| `R0.Y2.A1` | Geliştirme alanı | Başlangıç | DOĞRULANDI | Temiz kurulum ve yeniden başlatma/persistans geçti. [R0-FINAL](docs/results/R0-FINAL.md). |
| `R0.Y2.A2` | İletişim ve veri sözleşmesi | R0.Y2.A1 + R0.Y1.A2 | DOĞRULANDI | Migration, seed 2/2/2, OpenAPI, DB→API→web ve üretim demo sınırı geçti. [R0-FINAL](docs/results/R0-FINAL.md). |
| `R0.Y3.A1` | Misafir ve vardiya ekranlarının temeli | R0.Y1.A2 | DOĞRULANDI | Masaüstü ve dar mobil Chromium etkileşimleri geçti; R0-F001 düzeltildi. [R0-FINAL](docs/results/R0-FINAL.md). |
| `R0.Y3.A2` | Geliştirme komutları | R0.Y2.A1 | DOĞRULANDI | Yerel FAST/FINAL ve CI yapılandırması doğrulandı; uzakta çalışma gözlenmedi. [R0-FINAL](docs/results/R0-FINAL.md). |

## R1 · Bir talebin baştan sona çözülmesi

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R1.Y1.A1` | Personelin otele giriş yapması | R0-FINAL | DOĞRULANDI | [Personel akışı](README.md#ilk-yerel-personel-yöneticisi); şema/migration, seed 2/2/2 korunumu, OpenAPI ve FAST tipleri geçti. Kısa yerel web kontrolünde aynı kişi iki otelde farklı rol/kapsam gördü, eski oturum 401. R1-FINAL: aynı kişi iki otelde farklı rol, otel değişimi, çıkış sonrası veri erişimi yok; süresi dolmuş, yenilenen ve tekrar kullanılan davetler. R1.Y1.A2 ve R1.Y2.A1 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y1.A2` | Roller ve görünürlük | R1.Y1.A1 | DOĞRULANDI | [Ortak kapsam ve devir kuralı](docs/SECURITY.md#rol-sorgu-kapsamı-ve-üyelik-pasifleştirme-r1y1a2); davet/üyelik izinleri, pasifleştirme, FAST sözleşme ve 3 politika testi geçti. Yerel web smoke: rol taşınmadı, pasif otel erişimi kayboldu, diğer otel çalıştı. R1-FINAL: otel değişiminde yönetici yetkisi taşınmaz, departman dışı kayıt görünmez, pasif üyelik açık oturumda erişilemez ve diğer otel çalışır. R1.Y2.A1 ve R1.Y4.A1–A2 için girdi; açık iş devri R2.Y1.A1.G2–G3. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y2.A1` | Operasyon tanımları | R1.Y1.A2 | DOĞRULANDI | [Yönetim ekranı](README.md#operasyon-tanımları); FAST şema/OpenAPI/tip, politika ve yönlendirme testleri geçti; migration eski üyelikleri bağladı, seed 2/2/2 kimlik ve 2/6/6 operasyon sayısını korudu. Yerel web CRUD, çakışma, yedek adı değişimi, pasif ve eksik yedek kontrolü geçti. R1-FINAL: iki otelde 304; birinde kat hizmetleri pasif → havlu aynı otelin resepsiyonuna, diğer otelde eşleme ve kayıt kimlikleri korunur. R1.Y2.A2/R1.Y3.A1 ve R1.Y4.A1–A2 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y2.A2` | Odaya özel QR yaşam döngüsü | R1.Y2.A1 | DOĞRULANDI | [Oda QR kartı](README.md#oda-qr-kartı); FAST şema, OpenAPI, tip, QR birim ve yerel web/print/decode kontrolleri geçti; migration veriyi korudu. R1-FINAL: iki otelde 304; tekrar baskı aynı kart; yalnız bir otelin yenilenmiş eski kartı resepsiyon, yeni kartı doğru oda, diğer otel çalışır; iptal ve pasif oda geçersiz. Fiziksel basılı kart taraması R3 pilot girişi. R1.Y3.A1 için ortak çözümleyici, R1.Y3.A2 ayrı takip yaşam döngüsü. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y3.A1` | Talep açılışı | R1.Y2.A2 + R0.Y3.A1 | DOĞRULANDI | FAST şema, OpenAPI, tip ve 3 birim testi geçti; migration mevcut veriyi korudu. Ayrı yerel DB ile web kontrolünde yanıt kaybı sonrası aynı anahtar 1 talep/1 açılış olayı, bilinçli ikinci havlu 2 talep/2 olay ve doğru otel kuyruğu; farklı içerik aynı anahtarla 409. R1-FINAL: aynı havlu gönderiminin eşzamanlı tekrarı 1/1, bilinçli ikinci havlu 2/2; her iki durumda hedef doğru otelin kuyruğu. Kapsamlı yarış ve tarayıcı regresyonu FINAL’da. R1.Y3.A2 ve R1.Y4.A1–A2 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y3.A2` | Misafir takip bağlantısı | R1.Y3.A1 | DOĞRULANDI | [Takip akışı](README.md#misafir-takip-bağlantısı); FAST şema, OpenAPI, tip ve 8 birim testi geçti; migration veriyi korudu. Ayrı DB ile API kısa kontrolü 2 talep/2 açılış/2 takip, aynı gönderimde aynı bağlantı, QR yenilemesi bağımsız, tek iptal ve tekrarda yenilenmeme geçti. R1-FINAL: aynı odada iki talep, her bağlantı yalnız kendi talebini gösterir; QR yenilemesi ikisini etkilemez; birinin iptali yalnız o erişimi kapatır. Süre sonu, ağ hatası ve tarayıcı akışı FINAL’da. R1.Y4.A1–A2 ve R2.Y3 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y4.A1` | Kuyruğu gör ve görevi üstlen | R1.Y3.A1 + R1.Y1.A2 | DOĞRULANDI | [İş kuyruğu](README.md#personel-iş-kuyruğu); FAST şema, OpenAPI, tip ve 5 birim testi geçti; migration mevcut veriyi korudu. Ayrı DB ile API kısa kontrolü: yetkili kuyruk, yönetici üstlenemez, ilk üstlenme ve aynı görevli tekrarında tek olay/zaman, misafir İŞLEMDE. R1-FINAL: iki yetkili görevli aynı talebi eşzamanlı üstlenir, tek sorumlu/tek sahiplenme olayı; kaybeden güncel sahibi görür, kazananın tekrarında aynı zaman damgası; misafir takibinde İŞLEMDE. Tarayıcı ve yarış regresyonu FINAL’da. R1.Y4.A2, R2.Y1.A1–A2 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |
| `R1.Y4.A2` | Çözümü misafire ulaştır | R1.Y4.A1 + R1.Y3.A2 | DOĞRULANDI | [Talebi çözme](README.md#talebi-çözme); FAST şema, OpenAPI, tip ve 7 birim testi geçti; migration mevcut veriyi korudu. Ayrı DB ile API kısa kontrolü: yetkisiz/boş çözüm reddi, ilk çözüm, aynı tekrarda tek olay ve değişmeyen zaman, farklı metin 409; misafire yalnız açık mesaj. R1-FINAL: misafir havlu ister, görevli üstlenir, ayrı misafir mesajı ve iç not yazar, çözer; tekrar gönderimde tek çözüm olayı kalır; aynı bağlantıda ÇÖZÜLDÜ ve misafir mesajı görünür, iç not hem ekranda hem API yanıtında bulunmaz. Bütünleşik tarayıcı ve eşzamanlılık FINAL’da. R2.Y1.A2 ve R2.Y3.A1–A2 için girdi. [R1-FINAL](docs/results/R1-FINAL.md). |

## R2 · Vardiyalar boyunca güvenilir işletim

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R2.Y1.A1` | Yönlendirme ve yeniden atama | R1-FINAL | DOĞRULANDI | [Devir akışı](README.md#yönlendirme-ve-yeniden-atama); FAST Prisma, OpenAPI, tip ve 10 birim testi geçti; migration mevcut veriyi korudu. Ayrı DB ile API kısa kontrolü: yanlış kuyruktan yönlendirme, eski sahip bırakıldı, yeniden üstlenme ilk zamanı korudu, devir tekrarı tek olay, eski sürüm güncel durumu döndürdü, tek talep ve 4 sıralı sahiplik olayı, takip aynı. R2-FINAL: klima kat hizmetlerinden teknik servise yönlendirilir, teknik görevli üstlenir, vardiya sonunda meslektaşına devreder; aynı kimlik/takip, yeni sorumlu, ilk açılış ve sıralı geçmiş doğrulanır. Tarayıcı ve eşzamanlı kararlar FINAL’da; devir yetkisi saha teyidi açık. R2.Y1.A2, R2.Y2.A2, R2.Y3.A1–A2 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |
| `R2.Y1.A2` | Bekleme, itiraz ve kapanış | R2.Y1.A1 | DOĞRULANDI | [Yaşam döngüsü](README.md#bekleme-itiraz-ve-kapanış); FAST Prisma, OpenAPI, tip ve 13 birim testi geçti; migration veriyi korudu. Ayrı DB API kısa kontrolü: bekle/sürdür, ayarsız itiraz, aynı kayıtta iki çözüm ve onayla kapanış; ayar değişimi kayıtlı son tarihi korudu, test DB son tarihi geçmişe alınca bağımsız işçi tek kapanış, açık eylem ve tekrarda tek bağlı yeni talep. R2-FINAL yol 1: klima beklemede → sürdür → çöz → süre içi itiraz → aynı talep yeniden üstlen/çöz → onayla kapanır. Yol 2: yapılandırılmış süre dolar, bağımsız kapanış; geç itirazda misafir açıkça devam ederek önceki kayda bağlı tek yeni talep açar. Eşzamanlı karar/tarayıcı ve R1 takip regresyonu FINAL’da; itiraz süresi saha teyidi açık. R2.Y2.A1–A2, R2.Y3.A1–A2 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |
| `R2.Y2.A1` | Hedef süre hesabı | R1-FINAL | DOĞRULANDI | [Hedef süre](README.md#hedef-süre-hesabı); FAST şema, OpenAPI, tip ve 10 birim testi geçti; migration veriyi korudu. Ayrı DB API kısa kontrolü: ayarsız önceki talep, kategori/öncelik hedefi sabit, otel saat dilimi, bekle/sürdür ve bağlı yeni kaydın yeni politikası. R2-FINAL sentetik örnek: 23:50 açılış, 23:55 ilk üstlenme, 00:00–00:10 bekleme, devir sonrası 00:20 çözüm; ilk 5 dk, toplam 30 dk, hedefe sayılan hariç 20 dk/dahil 30 dk; tam 20:00 hedef içi, 1 ms aşım hedef dışı. Birim hesap geçti; gerçek DB/tarayıcı senaryosu FINAL’da. Süre ve bekleme politikası saha teyidi açık; R2.Y2.A2, R2.Y3.A1–A2 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |
| `R2.Y2.A2` | Teslim ve gecikme | R2.Y2.A1 + R2.Y1.A1 | DOĞRULANDI | [Bildirim kutusu ve işleyici](README.md#bildirim-teslimi-ve-gecikme); FAST şema, OpenAPI, tip ve 11 birim testi geçti; migration veriyi korudu. Ayrı DB API kısa kontrolü: olaydan kutuya, okundu ayrı, alıcısız teslim tekrar bekledi ve çözüm sonrası iptal, yinelenen işleyici turunda tek vardiya ve tek yönetici uyarısı, çözümden sonra geçmiş korundu. R2-FINAL 1: hedef aşılır, iki işleyici aynı işi görür, tek vardiya uyarısı; yapılandırılmış ikinci eşik aşılırsa tek yönetici yükseltmesi. 2: ilk teslim geçici hata alır, yeniden denemeden önce çözülür; yeniden başlayan işleyici eski uyarıyı aktif gecikme olarak teslim etmez. Eşzamanlılık, geçici hata ve tarayıcı kabulü FINAL’da; ikinci eşik ve vardiya muhatabı saha teyidi açık. R2.Y3.A1–A2 ve R3.Y2.A1 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |
| `R2.Y3.A1` | Personelin günlük iş ekranı | R2.Y1.A2 + R2.Y2.A1 | DOĞRULANDI | [Günlük iş ekranı](README.md#personelin-günlük-iş-ekranı); FAST Prisma, OpenAPI, tip ve 12 birim testi geçti; migration veriyi korudu. Ayrı DB API kısa kontrolü: resepsiyon telefon 304 klima, tekrar 1 talep/1 olay, teknik sahiplik/devir, kanal/açılış/aktör ve doğru özet. Üç görünüm aynı yetkili satırdan ve ortak hedef hesabından türetilir. R2-FINAL: resepsiyon 304 klima telefon açar, teknik bekleyen kuyruğuna düşer; görevli üstlenir, vardiya sonunda meslektaşına devredilir; ilk kişinin Benim işlerim listesinden çıkar, yeni kişiye girer, özet doğru kişiler, ilk açılış ve telefon kanalı korunur. Tarayıcı ve yanıt kaybı FINAL’da; vardiya saatleri/muhatapları saha teyidi açık. R2.Y3.A2 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |
| `R2.Y3.A2` | Yönetici görünümü ve dil | R2.Y3.A1 + R2.Y2.A2 | DOĞRULANDI | [Yönetici görünümü](README.md#yönetici-görünümü); FAST Prisma, OpenAPI, tip, belge ve 5 birim testi geçti; migration mevcut veriyi korudu. Otel/kişi kapsamlı 10 dk sayaç fotoğrafı ile filtreli liste, anlık/dönemsel ayrım, yerel gün/DST, TR/EN tercihi. R2-FINAL: aynı değerlendirme anı ve filtrede liste sayısı, ikinci otel ayrımı, iki dil, iç not sınırı. R3.Y1.A1 için girdi. [R2-FINAL](docs/results/R2-FINAL.md). |

## R3 · Gerçek otelde sınırlı pilot

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R3.Y1.A1` | Pilot ortamı | R2-FINAL | UYGULANDI | [Dağıtım ve işletim](docs/DEPLOYMENT.md); staging/pilot ayrı Compose projesi ve sırları; sürüm imajı, migration ve uyumlu geri dönüş. FAST tüm kapsamlar, derleme, 7 işleyici/yaşam döngüsü testi ve iki ortam config doğrulaması geçti. İzole yerel staging Compose: kilitli imaj build, boş DB migration, web/API aynı test build kimliği `b1922bfa90b7e897060f642050631c2a0ff02f98`, /ready, demo 401 ve seed reddi (0 otel), ops sağlıklı; API durdurma + sentetik kuyruk/kalıcı hata ile dört uyarı türü stdout ve file teslimi, yeniden başlatma geçti. Kurumsal CA secret mount ve non-root dosya sahipliği düzeltildi. Pilot sağlayıcısı, TLS, gerçek altyapı sorumlusu/harici teslim ve yayın gözlemi açık; günlük DB korunmuş. R3.Y1.A2 ve R3-FINAL pilot girişine girdi. |
| `R3.Y1.A2` | Veri kurtarma ve gizlilik | R3.Y1.A1 | UYGULANDI | [Kurtarma ve gizlilik](docs/RECOVERY.md); ayrı kaynak/hedef, dump bütünlük ve karantina, eski erişim ve teslim iptali, otel kapsamlı JSON ve silme talebi; FAST şema/OpenAPI/tip/belge geçti. Pilot RPO/RTO, saklama ve yetkili teyidi açık; bütünleşik restore ve açık işin sürdürülmesi [R3-FINAL](docs/results/R3-FINAL.md) içinde doğrulandı. |
| `R3.Y2.A1` | Pilot oteli yapılandır | R2-FINAL | UYGULANDI | [Kurulum kartı](docs/pilot/kurulum.md); /staff/operations/import önizleme, idempotans ve resepsiyon koruması, QR eşleştirme ve tek vardiya yönergesi. FAST OpenAPI/tip/belge geçti. Gerçek oda/kat, vardiya, yetkili, fiziksel telefon ve destek teyidi bekliyor. |
| `R3.Y2.A2` | Sınırlı kullanımı yürüt | R3.Y2.A1 + R3.Y1.A2 | BLOKE | [Sınırlı kullanım hazırlığı](docs/pilot/sinirli-kullanim.md) tamamlandı; bağımsız sentetik cihaz başlatma komutu `scripts/device-rehearsal.sh` (mevcut QR anahtarını korur); G1 giriş kanıtı, G2 gerçek vardiya ve tekrar kayıt gözlemi, G3 sahada yedek işleyiş teyidi açık. |
| `R3.Y3.A1` | Pilotu ölç | R3.Y2.A1 | UYGULANDI | [Ölçüm kartı](docs/pilot/olcum.md); /staff/manager/pilot oda/kanal/dönem/vardiya kırılımı ve ortak süre hesabı, paydalar/eksik veri; FAST OpenAPI/tip/belge. Otel başlangıç verisi, dönem ve hedef teyidi açık. Sentetik n=1 rapor ve otel kapsamı [R3-FINAL](docs/results/R3-FINAL.md) içinde doğrulandı. |
| `R3.Y3.A2` | Pilot sonucunu karara çevir | R3.Y2.A2 + R3.Y3.A1 | BLOKE | [R3-FINAL](docs/results/R3-FINAL.md); gerçek vardiya gözlemi, yönetici kararı ve ikinci otele taşınabilir kurulum tarifi bekliyor. |

## R4 · Ücretli müşteri ve genel satışa çıkış

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R4.Y1.A1` | Yeni oteli bağımsız aç | R3-FINAL veya K07 teknik istisnası | UYGULANDI | [Otel kurulum sözleşmesi](docs/HOTEL-SETUP.md); işletmeci komutu, atomik varsayılanlar ve ilk davet, aynı kimlikte tekrar/yenileme ve kabulden devam; FAST şema/API/web/belge, ayrı cihaz DB migration; gerçek web yönetici daveti, 304 aktarımı 1 sonra 0, bağımsız 304 QR, ilk kart ve QR talep/takip regresyonu geçti. CSV CRLF onay düğmesi düzeltildi. R4-FINAL bağımsız kabul ve saha teyidi bekliyor. |
| `R4.Y1.A2` | Müşteri yönetimi ve ayrılış | R4.Y1.A1 + R3.Y1.A2 | UYGULANDI | [Ayrılış sözleşmesi](docs/HOTEL-OFFBOARDING.md); /staff/hotel-management, API ve işletmeci komutu; yönetici devri, idempotent kapanış isteği, R3 export/teslim teyidi, otel kapsamlı kapanış ve harici kapanış defteri, restore karantina koşulu. FAST Prisma/OpenAPI/API/web/belge, migration ve build geçti. Yalnız sentetik B gerçek API provasında yeni yönetici kabul/devir, B export, tek kapanış, eski oturum/QR/takip kapalı, bekleyen 0, tarih null, A kuyruğu/304 değişmedi. R4-FINAL: B devir → B teslim → kapanış → eski erişim sonu, eşzamanlı A çalışır; recovery uzlaştırma ve tarayıcı kabulü FINAL’da. Saklama, hizmet hakkı ve teslim alıcısı saha teyidi açık. |
| `R4.Y2.A1` | İlk ticari teklif | R3-FINAL veya K07 teknik istisnası | UYGULANDI | [Ticari teklif sözleşmesi](docs/COMMERCIAL-OFFER.md); /commercial, demo ve özel teklif kabulü; işletmeci `commercial:manage` ile taslak/sürüm ve iç maliyet. FAST Prisma/OpenAPI/API/web/belge, migration/build geçti. Sentetik mobil demo → eksik taslak sunumu reddi → v1 → revize v2 → eski kabul 404 → web v2 kabul ve aynı tekrar; tek kayıt, otel sayısı değişmedi, bilinmeyen maliyet null, ödeme/hizmet hakkı yok. R4-FINAL aynı senaryo; gerçek fiyat, destek, dönem, para birimi ve ticari karar açık. |
| `R4.Y2.A2` | Abonelik ve tahsilat | R4.Y2.A1 + R4.Y1.A1 | PLANLANDI | — |
| `R4.Y3.A1` | Operasyon sorumluluğu | R3-FINAL | PLANLANDI | — |
| `R4.Y3.A2` | Satışa açılacak sürüm | R4.Y3.A1 + R4.Y1.A2 + R4.Y2.A2 | PLANLANDI | — |

## Kapanış kararları

Ayrıntılı senaryo ve düzeltme adresleri [TESTING.md](docs/TESTING.md) içinde yer alır. Tamamlandığında sonuç belgesine ve doğrulanan commit’e burada bağlantı verilir.

| Kapı | Karar | Kanıt |
|---|---|---|
| R0-FINAL | GEÇ | [Kapanış kaydı](docs/results/R0-FINAL.md); sınanan kod: `348cd1f80dcc0ca98e9f609f45b4b9f1b724b918` |
| R1-FINAL | GEÇ | [Kapanış kaydı](docs/results/R1-FINAL.md); sınanan kod: `a5106c1f326bca4efe403a907dee030a65b97f73` |
| R2-FINAL | GEÇ | [Kapanış kaydı](docs/results/R2-FINAL.md); sınanan kod: `fbfe0f7d990c14be67966cfb4c70dc121a2373ef` |
| R3-FINAL · PİLOT-GİRİŞ | DIŞ KANIT BEKLİYOR | [R3-FINAL](docs/results/R3-FINAL.md); teknik aday `aae39c7`, restore ve kapsam doğrulandı; gerçek saha ve alıcı açık. |
| R3-FINAL · PİLOT-ÇIKIŞ | DIŞ KANIT BEKLİYOR | [R3-FINAL](docs/results/R3-FINAL.md); gerçek vardiya ve yönetici kararı yok. |
| R4-FINAL · TİCARİ KABUL | Bekliyor | — |

R4’te satışa hazır olma, canlı sürümün gözlenmesi ve ilk ödeme ayrı tarih ve kanıtlarla kaydedilir. Bugünkü planlama aşamasında üçü için de operasyon kaydı yoktur.

## Koşullu yollar

Açılış nedenini, kapsamını ve dönüş noktasını [ana planın 6. bölümünde](docs/MASTER-PLAN.md) ilgili kimlikle bul. Koşul gerçekleştiğinde adımın sorumlusunu ve dayanağını bu tabloya ekle.

| Adım | Kapsam | Başlangıç durumu |
|---|---|---|
| X1.Y1.A1 | Personel mobil uygulaması | Koşul bekliyor |
| X2.Y1.A1 | PMS bağlantısı | Koşul bekliyor |
| X3.Y1.A1 | Otomatik ödeme | Koşul bekliyor |
| X4.Y1.A1 | Olay dağıtımını büyütme | Koşul bekliyor |
| X5.Y1.A1 | Serbest metin sınıflandırma | Koşul bekliyor |
