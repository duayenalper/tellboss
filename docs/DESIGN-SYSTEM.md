# Ekran davranışları ve tasarım standardı

Bu belge ekran geliştirmelerinde kullanılacak davranış sözleşmesini kaydeder. R0.Y3.A1, bu ilkeleri somut ilk ekranlara, ortak bileşenlere ve klavye/dokunma davranışlarına dönüştürecek adımdır.

## Ekranların bilgi sırası

| Yüzey | İlk görülen bilgi | Birincil eylem | İlgili adım |
|---|---|---|---|
| QR açılışı | Otel, oda, dil | Talep türünü seçmek | R1.Y2.A2, R1.Y3.A1 |
| Talep formu | Kategori ve isteğe bağlı açıklama | Talebi göndermek | R1.Y3.A1 |
| Misafir takibi | Talebin güncel durumu, misafire açık son güncelleme | Duruma göre takip, R2'de onay veya itiraz | R1.Y3.A2, R2.Y1.A2 |
| Personel kuyruğu | Oda, kategori, durum, geçen süre ve mevcut sahip | Uygun işi üstlenmek veya kendi işini açmak | R1.Y4.A1 |
| İş detayı ve devir | Güncel sahip, bölüm, durum ve geçmiş | Çözüm girmek, beklemeye almak veya yetkiye göre devretmek | R1.Y4.A2, R2.Y1 |
| Yönetici | Otel, dönem, bekleyen ve geciken işler | İlgili filtreli kuyruğa inmek | R2.Y3.A2 |

## Ortak etkileşim kuralları

- **Gönderim.** İlk dokunuştan sonra işlem sürerken “Gönderiliyor” göster. Sunucu kaydı onaylandığında takip bağlantısını sun. Yanıt kaybolduğunda “Yeniden dene” aynı gönderimi sürdürür. Misafire henüz doğrulanmamış bir başarı gösterme.
- **Görevi üstlenme.** İş başka personel tarafından alındıysa güncel sahibi ve kullanıcının erişebildiği eylemi göster. Ekran, eski bir kuyruk satırını geçerli sahip gibi sunmamalıdır.
- **Boş liste ve kesinti.** “Bekleyen iş yok” başarılı ve boş bir sorgunun sonucudur. Yüklenme, bağlantı hatası ve yeniden deneme ayrı durumlardır. Bağlantı döndüğünde listeyi tazele.
- **Süresi dolmuş bağlantı.** Eski oda kartı ve süresi dolmuş takip bağlantısı için otelin resepsiyon yolunu göster. QR açılışında oda geçmişini, misafir görünümünde iç notları açma.
- **Dil ve erişim.** TR/EN misafir metinlerini çevrilebilir anahtarlarla tut. Durum etiketini renge ek olarak metinle ver. Form alanlarını etiketle, odak sırasını ve görünür klavye odağını koru. Uzun metin ve dar telefonda ana işlemin görünürlüğünü gözet.
- **Operasyon zamanı.** Otel saat dilimiyle zamanı göster. Talep yaşı, ilk üstlenme ve çözümü ayrı anlamlarla adlandır. Filtreli rapordan kuyruğa geçişte tarih aralığı ve kapsamı koru.

Koşullu native istemci yolu, yürürlükteki kullanıcı akışlarını aynı ürün sözleşmesine bağlar. İlk cihaz ve görsel davranış doğrulamasının yeri ilgili roadmap'in FINAL aşamasıdır. [Ana plan](MASTER-PLAN.md) · [Güncel iş sırası](../ROADMAP.md)

## Mobil web arayüzü

- Tellboss paleti indigo, nötr yüzeyler ve semantik durum renklerinden oluşur. Yeşil işaret kayıt etkinliğini belirtir; çevrimiçi olma göstergesi değildir.
- Personel menüsü dar ekranda güvenli ekran alanını gözeten alt navigasyondur; bölümler mevcut otel ve rol yetkilerine göre görünür. Misafir QR ile doğrudan talep formuna ulaşır.
- Personel web uygulaması ana ekrana kurulabilir. Statik dosyalar önbelleğe alınır; özel sayfalar ve işlem yanıtları önbelleğe alınmaz. Çevrimdışıyken bağlantı uyarısı gösterilir. Talep gönderme ve görev güncelleme bağlantı ister.
- Tasarım referansı: [Emil Kowalski / apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design).
