# Yeni test turu — 02 Marketing ve Menü Oluşturma Aracı

**Sonuç:** 25/25 senaryo grubu GEÇ; sayfa içi CTA alt senaryoları 48/48. 232 gerçek ekran kanıtı (229 işlem/tekrar durumu + 3 ilk ürün hatası). Gerçek posta, cihaz paylaşımı ve fiziksel kamera ayrı kapsamdır.

| Akış | Sonuç |
| --- | --- |
| Ana sayfa, üst menü ve CTA | GEÇ |
| Çözümler 6 hedef, fare/klavye aç-kapat, mobil menü | GEÇ |
| Alt menü tüm iç bağlantılar, yasal sayfalar ve PDF indirme | GEÇ |
| FAQ düğmelerinin her biri açma ve kapatma | GEÇ |
| 3 paket CTA, 3 işletme tipi, 19 hizmet seçim düğmesi | GEÇ |
| Zorunlu alan, sentetik başvuru ve mailto hedefi | GEÇ (dış posta uygulaması engelli) |
| 48 sayfa içi bağlantı, blog yazıları | GEÇ |
| Menü aracı: işletme formu, PDF/fotoğraf/örnek kaynak seçenekleri | GEÇ |
| Geçersiz dosya reddi ve yeni dosyayla toparlanma | GEÇ |
| İki sayfalı gerçek PDF, 4 ürün/fiyat, iki sayfa seçici | GEÇ |
| Ürün adı, kategori, alt kategori, fiyat ve açıklama; ekleme/silme | GEÇ |
| Negatif, hatalı, sıfır fiyat ve gerçek klavyeyle ondalık fiyat | GEÇ |
| İngilizce alanları aç/kapat ve TR/EN önizleme | GEÇ |
| Ürüne görsel yükleme, havuzdan seçme | GEÇ |
| Kırp ekranı, Vazgeç, sürükle-seç, Kırp ve ürüne bağla | GEÇ |
| Her kategori ve dört ürün ayrıntısı; Kapat ve dış alan | GEÇ |
| Şifreli .menu indirme, şema ve meta doğrulama | GEÇ |
| Bize mail aç, indirme sonrası Maili açın hedefi | GEÇ (yalnız mailto hedefi) |
| Örnek menü, son ürünü silme ve tekrar ekleme, boş liste indirme kilidi | GEÇ |
| Fotoğraf OCR + taranmış PDF OCR (4/4 ürün ve fiyat) | GEÇ |
| Mobil menü oluşturma ve önizleme | GEÇ |

## Tespit edilen ve giderilen eksiklikler

1. Çözümler açılır menüsü klavyeyle Enter'da açılmıyordu; tıklama ve hover uyumlu, Escape ile kapanan ve odak çıkışında kapanan davranış eklendi. Mobil menü düğmesi erişilebilir aç/kapat ismi aldı. Son gerçek tarayıcı tekrarında fare, klavye ve mobil geçti.
2. Negatif fiyat ve sayıyla başlayıp bozuk ek taşıyan fiyat kabul ediliyordu. Negatif/geçersiz değer geçerli fiyat olarak saklanmıyor.
3. Gerçek klavyeden `95,50` girişinde kontrollü input virgülü silerek `9550` yazıyordu. Geçici yazım metnini koruyan fiyat girdisi eklendi; gerçek tuşlarla `95,50` ve blur sonrası `95.5` doğrulandı.
4. Son ürün silindiğinde editör tamamen kayboluyordu. Boş editör ve Ürün ekle erişilebilir kaldı, indirme kapalı. Gerçek tarayıcıda doğrulandı.

Build ve TypeScript (web build) son kodla başarılı. Chunk boyutu uyarısı mevcut, build durmadı. İlk testte eski/çok geniş seçici sorunları (footer, ürün adı, blog metni ve değişen liste indeksleri), ayrıca dış mailto engeli ile oluşan screenshot hatası yaşandı; testler doğru seçicilerle ve dış posta engeli aşılmadan yeniden çalıştırıldı. İlk loglar saklandı; 48/48 CTA tekrar testi ayrı kayıt. 25 grup sonucu bu tekrarlar kullanılarak hesaplandı.

## Kanıtlar

- [233 sayfalık, her ekran ayrı test raporu](evidence/round2/TellBoss-02-Marketing-Menu-Araci.pdf)
- [232 orijinal ekran görüntüsü, sonuçlar ve test betikleri](evidence/round2/TellBoss-02-Ekran-Goruntuleri.zip)
- Ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-02-marketing-menu/`.

Sentetik iki sayfalı PDF, taranmış PDF ve fotoğraf dosyaları kullanıldı. Kamera donanımı kullanılmadı. Web Share cihaz paylaşımı bu tarayıcıda görünür değildi; gerçek mail gönderimi yapılmadı (browser mailto hedefi yakalandı, bulut dış uygulamayı engelledi). .menu şifreli paketi indirildi ve meta/algoritmik alanları kontrol edildi; gerçek private key/production import bu kapsamda kullanılmadı. Önceki/G08 ve Bölüm 01 üretim dağıtımı yapılmadı.

Sıradaki bölüm 03 — Plus Cafe sipariş yönetimi.
