# R3-FINAL · Pilot giriş ve çıkış

**Karar: DIŞ KANIT BEKLİYOR.** 1 Aralık 2026 UTC. Teknik prova tamamlandı; gerçek pilot giriş/çıkış kararı verilmedi. [K07](../DECISIONS.md) yalnız R4 teknik geliştirmesine izin verir; saha ve ticari kabul açık kalır.

## Aday ve ortam

- Başlangıç `908299f40d9e18b4677ecb59a285efc61ec4c326`; son sınanan kod `aae39c736eefa193d50ea1bc1c344d72753a785f` (ürün değişiklikleri `da64efb`, hazırlık `aae39c7`). R2-FINAL `4f995a1` ata commit.
- Temiz detached worktree, kilitli pnpm kurulumu, Prisma generate, gerçek PostgreSQL 17, tüm FAST kapsamları (şema, OpenAPI, web/API tip, belge), production derleme başarılı. Staging için ayrı Compose projesi `tellboss-staging-r3-prova`, ayrı DB/volume ve yalnız loopback test portu; sentetik fixture açıkça ayrıldı. API/web production süreçleri temiz worktree kodundan çalıştı; günlük geliştirme DB/volume'u kullanılmadı.
- Gerçek pilot sunucusu, gerçek otel verisi ve fiziksel telefon bu oturumda yok; hiçbir dış dağıtım veya otelle iletişim yapılmadı.

## PİLOT-GİRİŞ

| Görev | Gözlenen teknik kanıt | Saha durumu |
|---|---|---|
| R3.Y1.A1.G1–G3 | Önceki `908299f` staging Compose imaj/DB/ops kanıtı üzerine, yeni şemalı **normal staging DB** üzerinde önce `908299f` sonra `aae39c7` production API/web aynı sürüm kimlikleriyle /ready ve /version verdi; iki talep sayısı korundu. Bu sürüm değiştirme provası host süreçleri ve Compose PostgreSQL ile yapıldı; gerçek pilot dağıtımı veya yeni imajların Compose rollback icrası değildir. API durduğunda aday ops:check 1 döndü, yerel dosyaya API_NOT_READY ve sentetik sorumlu/sürüm/ilk müdahale yazıldı. | TLS, pilot sunucusu, harici teslim alıcısı ve gerçek alındı teyidi açık. |
| R3.Y1.A2.G1–G3 | Ayrı kaynak ve karantina hedefi; SHA256 dump doğrulaması, migration zinciri, açılış/ilk üstlenme/sahiplik ve olaylar aynı. Otel A export yalnız A kayıtları, B isteği 403; B talebi için A silme isteği 404, A isteği tekrarında aynı ID. Export'ta token/key/parola özeti yok. Sentetik karantinada A notu temizlendi, B notu değişmedi. | Onaylı RPO/RTO, saklama, gerçek yetkili ve bağımsız silme defteri bekliyor. |
| R3.Y2.A1.G1–G3 | Gerçek API'de CSV önizleme 1 mevcut/2 yeni; onay 2 yeni, tekrar 0; hatalı satır tüm yazmayı engelledi. B otelinde A'ya eklenen 399 yok. İki otelin 304 oda QR bağlamından gerçek talep açıldı ve A kuyruğu yalnız A talebini döndürdü. | Gerçek kat/oda listesi, kapsam onayı, basılı kart ve desteklenen fiziksel telefon, vardiya ve yedek telefon süreci teyidi açık. Yazılımsal QR üretimi/bağlamı fiziksel tarama değildir. |
| R3.Y3.A1.G1–G3 | Sentetik pilot raporu: kat/oda/kanal/vardiya/dönem filtreli A raporu n=1, ilk üstlenme n=1, ortanca mevcut; bulunmayan oda 999 ayrı uyarı. B raporu seçili A üyeliğiyle 403. Paydalar ve eksik veriler ölçüm kartında. | Önceki kanal başlangıç verisi, gerçek örnek, dönem ve hedefler yok; önce/sonra kıyas yapılamaz. |
| R3.Y2.A2.G1–G3 | Sabit kod ve açık saha başlangıç/durdurma/tekrar giriş gözlem kartları hazır. | G1 gerçek giriş onayı, G2 gerçek vardiya/tekrar giriş, G3 gerçek yedek iş akışı teyidi açık. |

### R3.Y2.A1 · Oda–QR–departman–vardiya hesabı kanıtı

66228ac sonrası belge incelemesinde mevcut `aae39c7` staging provasının senaryosu ve başarılı sonuç kaydı yeniden incelendi; yeni prova yapılmadı. A ve B otellerinin ayrı 304 oda kartları ile havlu talebi açılmıştı. A otelinin Kat hizmetleri departmanına `DEPARTMENT_STAFF` olarak davet edilen sentetik görevli, daveti kabul edip giriş yaptı ve A'nın 304 talebini gerçek claim API'sinde `CLAIMED` sonucuyla üstlendi. Claim sorgusu aktif otel üyeliği ve departman sınırını zorunlu kılar. A yönetici kuyruğunda yalnız A talebi, pilot raporunda n=1 ve üstlenilen n=1 doğrulandı. Departman personelinin kapsam dışı işlerinin listelenmediğine ilişkin ayrıca [R1-FINAL](R1-FINAL.md) R1.Y1.A2 kanıtı mevcuttur. R3 provasında görevli adına ayrı liste sorgusu kaydedilmemiştir; kanıt, yetkili departman kapsamındaki başarılı üstlenme ve yönetici kuyruk sorgusudur. Fiziksel kart taraması ve gerçek vardiya hesabının otel/rol/departman teyidi saha adımı olarak açıktır.

### Kurtarma provası ölçümü

- Kaynak son yedek başlangıcı/bitişi: **2026-12-01 03:36:38 UTC**. Yedek + boş DB restore + karantina komutları ölçümü **6,84 sn**. Kaynağın uygulaması yedekten önce durduruldu; iki Request, üç RequestEvent, ilk üstlenme ve sahiplik kimliği ile zamanları birebir karşılaştırıldı. Prova sırasında yedek sonrası kaynak yazısı yok, gözlenen kayıt kaybı 0; gerçek RPO değildir.
- Eski personel oturumu ve takip iptal edildi, PENDING teslim 0. Ayrı sentetik hedefte gizlilik isteği uzlaştırıldı. Docker `none` ağına ek bağlantı yapılamadığı gözlendi; yalnız kurtarma container'ı kaldırılıp aynı recovery volume ile yeni loopback test container'ı açıldı. [Kurtarma yordamı](../RECOVERY.md) buna göre düzeltildi.
- 03:37:23 UTC'de kurtarma API hazır; aynı sahip kimliğiyle açık talep çözüldü, 2 talep/4 olay ve işleyici turundan sonra 0 PENDING doğrulandı. Yedek başlangıcı ile API hazır arası yaklaşık **45 sn** (elle bağlantı yordamı düzeltmesi dahil; tam pilot RTO taahhüdü değil). Sentetik görevlinin test parolası yeniden oluşturuldu, kimliği değişmedi. Eski bildirimlerin tekrar üretilmemesi için recovery fence uygulanır; bu çiti tanımayan eski sürüme kurtarılmış DB üzerinde dönülmez.
- İlk rapor HTTP 400 kontrolü test aracının milisaniye yerine mikrosaniye biçimini yollamasından kaynaklandı; belgelenen ISO milisaniye biçimiyle temiz izole source yeniden kuruldu ve senaryo geçti. Ürün koduna ek düzeltme gerekmedi.
- Uygulama log satırları denetlendi: genel hata kodları/uyarı metinleri ve toplu ops sayıları; misafir notu veya erişim anahtarı rapora alınmadı. Harici ters proxy log politikası gerçek ortam kurulumunda teyit edilecek.

## PİLOT-ÇIKIŞ · R3.Y3.A2

Gerçek vardiya yürütülmedi; ölçüm kartında gerçek sonuç, hata sınıflaması veya otel yöneticisinin devam/uzat/sonlandır kararı yok. Son karar uydurulmadı. Teknik bulgu (Docker none bağlantısı) R3.Y1.A2.G2 yordamında düzeltildi ve yeniden doğrulandı. Saha gözlemleri geldiğinde her bulgu teknik/yapılandırma/benimseme olarak ayrılacak, görev ve sorumluya bağlanacak; gerekiyorsa aynı seçili vardiyada tekrar gözlem yapılacak.

**Devam koşulu:** yetkili otel yöneticisinin teyitli kat/oda/telefon/shift kapsamı ve destek kişisi; gerçek pilot ortamına yetkili dağıtım, fiziksel QR telefon taraması, gerçek işletim uyarısının ulaştığına dair kanıt. Ardından R3-FINAL PİLOT-GİRİŞ → R3.Y2.A2 gerçek vardiyalar → R3.Y3.A2 pilot değerlendirmesi, yönetici kararı ve ikinci otele taşınabilir kurulum tarifi → PİLOT-ÇIKIŞ. Ürün sahibinin [K07](../DECISIONS.md) kararıyla yalnız R4.Y1.A1 teknik geliştirmesi saha kabulünden önce açılmıştır; gerçek saha kabulü hâlâ bekler.


### Yazılımla QR çözme + tarayıcı doğrulaması (R4 öncesi)

Mevcut sentetik cihaz ortamı (`bb63bae` çalışan sürüm, `109925a` başlangıç) ve oda 304 PDF'si korundu. PDF sayfası rasterleştirildi ve jsQR ile QR görüntüsünden gerçek HTTPS adresi çözüldü. Adres doğrudan 390×844 mobil Chromium bağlamında açılmaya çalışıldı; izole tarayıcı önizleme erişiminden misafir formuna ulaşamadı. Bu nedenle yerel uygulama kontrolü ayrı yapıldı: aynı çözülen yol ve anahtar fragmenti, yalnız hostu loopback olarak değiştirerek açıldı. Sentetik Otel A · Oda 304, hizmet kategorileri ve Havlu isteği görüldü; form gerçek kayıt onayı verdi, takip bağlantısı Havlu isteği / Açık durumunu gösterdi. Takip anahtarının özetiyle ilgili DB kaydı birebir eşleştirildi: A / 304 / Kat hizmetleri / OPEN. Aktif oda kartı yenilenmedi. R4 yeni otel kurulumundan ve CSV arayüz düzeltmesinden sonra aynı PDF tekrar çözüldü; yerel tarayıcıda yeni havlu talebi, takip ve aynı kayıt kimliğinin A yönetici kuyruğunda 304 / Kat hizmetleri / OPEN olarak listelenmesi yeniden doğrulandı. Fiziksel cihaz, basılı kart, gerçek otel ve vardiya kabulü yapılmadı. Ham QR ve takip bağlantısı bu kayda alınmadı.
