# Tellboss · Teknik kontrol ve FINAL senaryoları

FAST sırasında etkilenen bileşenin derleme veya tip kontrolü, değişen şemanın doğrulaması ve belge paketlerinde içerik kontrolü uygulanır. Çalıştırılabilir komutlar R0.Y2.A1 ve R0.Y3.A2 ile gerçek paket betiklerinden README’ye alınır. Aşağıdaki senaryolar planlanan kapanış işleridir. Güncel kararlar [ROADMAP](../ROADMAP.md), yürütülmüş sonuçlar [sonuç dizini](results/README.md) üzerinden bulunur.

| Kapanış | Senaryo / doğrulama | Geçiş koşulu | Sorun çıkarsa |
|---|---|---|---|
| R0-FINAL | Temiz kurulum, web–API–DB örnek çağrısı, migration, iki örnek otel, sözleşmeden istemci üretimi veya doğrulaması, temel mobil görünüm. | İkinci bir checkout aynı komutlarla başlar ve aynı sözleşmeyi kullanır. | R0.Y2 kurulumu veya veri sözleşmesi, R0.Y3 komutlar. |
| R1-FINAL | 304 numaralı odadan talep aç. İki görevli üstlensin. Kazanan çözsün, misafir sonucu görsün. İkinci otel, eski QR ve tekrar gönderim senaryolarını da çalıştır. | Geçerli akış tamamlanır. Oteller arası veri görünürlüğü, mükerrer kayıt ve çift sahiplik bulunmaz. | Kapsam R1.Y1, QR R1.Y2, tekrar R1.Y3, sahiplik R1.Y4. |
| R2-FINAL | Yanlış bölüm → devir → bekleme → gecikme → çözüm → itiraz → yeniden çözüm. Telefonla kayıt ile gece vardiyasını da dahil et. | Olay geçmişi, kuyruk, uyarı ve rapor aynı sonucu verir. R1 çekirdek akışı çalışır. | Zaman hesabı R2.Y2.A1, teslim R2.Y2.A2, sahiplik R2.Y1, rapor R2.Y3. |
| R3-FINAL / PİLOT-GİRİŞ | Pilot sürümünü sabitle. İki otelli erişim sınırını, basılı QR’ı desteklenen gerçek telefonda, açık talepli yedekten geri yüklemeyi, dağıtım geri dönüşünü ve sorumluya ulaşan uyarıyı doğrula. Otel yetkilisinin kapsam onayını al. | Pilot kat, vardiya, destek sorumlusu ve telefonla yedek süreç belli. Temel işletim kanıtları mevcut. | Teknik eksikte R3.Y1/R3.Y2; otel veya cihaz bekleniyorsa saha kısmı bekler. |
| R3-FINAL / PİLOT-ÇIKIŞ | Aynı kapanış içinde gerçek vardiyaları gözle, yetkiliyle sonuçları değerlendir. | Yeterli gözlem + kabul → R4. Veri azsa uzat. Akış aksıyorsa ilgili adımı düzeltip tekrar gözle. | R3.Y3.A2 kararı ve ilgili asıl görev. |
| R4-FINAL / TİCARİ KABUL | Bağımsız ikinci otel kurulumu, teklif → hizmet hakkı → yenileme/iptal → veri teslimi, destek olayı, kurtarma ve canlı sürüm kontrolü. | Teknik kabul ve işletme onayından sonra satışa hazır. Gerçek dağıtım görülürse “yayımlandı”, gerçek ödeme teyidi varsa “ilk ücretli otel” işaretlenir. | Kurulum R4.Y1, tahsilat R4.Y2, işletim/yayın R4.Y3. |

## R0-FINAL kontrol ayrımı

Çalıştırılabilir komutların sahibi [README komut rehberi](../README.md#komut-rehberi-repo-kökünden). R0-FINAL ayrı bir oturumda, doğrulanacak commit ve ortam kaydedilerek yürütülür. Otomasyon ve gözlem birbirinin yerine geçmez.

| Kontrol | Nerede / kanıt |
|---|---|
| Temiz ikinci checkout ve bağımlılıklar | R0-FINAL otomatik komutu, yerel ya da elle tetiklenen CI; sabit HEAD, kilitli kurulum, tip ve derleme çıkış kodları. |
| PostgreSQL, migration, iki otel | Geçici Compose projesinde şema doğrulaması, migration, iki seed çağrısının ardından 2 otel/2 kullanıcı/2 üyelik sayımı; günlük volume korunur. |
| OpenAPI ve örnek zincir | Üretilen tiplerin sözleşmeyle eşleşmesi, yayımlanan belge, sağlık yanıtı (yalnız API), üyelik kapsamlı otel sorgusu, diğer otel için 403 ve web ana sayfasındaki gerçek seed adı. |
| Demo ekranlarının erişimi | Geliştirme modunda ana girişten iki rota ve başlangıç içeriği HTTP kontrolü. HTTP 200 yalnız erişim kanıtıdır. |
| Misafir akışı ve erişilebilirlik | Dar telefon ve masaüstü tarayıcıda TR/EN, kategori doğrulama, gönderiliyor, hata ve metin korunarak yeniden deneme, tek talep durumu/son güncelleme, iç notun görünmemesi; klavye odağı ve dokunma hedefleri. Görsel/etkileşim kanıtı kaydet. |
| Vardiya akışı ve erişilebilirlik | Dar telefon ve masaüstü tarayıcıda oda, kategori, geçen süre, sahip; sahipsiz/devir bekleyen iş, klima devri sonrası yeni sahip ve aynı kimlik/açılış zamanı; yükleniyor/boş/hata ve yeniden deneme ayrımı; oda ve ana eylemin kesilmemesi. Görsel/etkileşim kanıtı kaydet. |
| Ürün sözleşmesi ve saha sınırı | Havlu/klima geçişleri, aktörler, görünür alanlar ve pilot varsayımı belgeden incele; gerçek cihaz gözlemi yapılmadıysa bunu ayrı açık kanıt olarak belirt. |

Otomatik komut veya CI başarılı olsa bile ROADMAP durumları kendiliğinden değişmez. R0-FINAL oturumunda manuel gözlemler tamamlanır, [sonuç kaydı](results/README.md) hazırlanır ve ilgili kabul kararı verilir.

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
