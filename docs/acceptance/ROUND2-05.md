# Yeni test turu — 05 Premium Cafe

**Sonuç:** 16/16 gerçek tarayıcı senaryosu GEÇ; 61 ekran kanıtı (58 son durum, 3 ilk hata). 10 Aralık 2026.

| Senaryo | Sonuç |
| --- | --- |
| Operator giriş ve Premium yönetim menüsü | GEÇ |
| TR/EN gerçek içerik, kategori, alt kategori, açıklama, fallback ve tercih | GEÇ |
| Tükendi, eski sepet reddi, EN korunması, Geri aç | GEÇ |
| Stok ağ hatasında görünür uyarı ve tekrar | GEÇ (düzeltme) |
| Kampanya TR/EN, aktif/pasif ve Kaydet | GEÇ |
| Kampanya başlangıç/bitiş tarihi | GEÇ |
| Marka sloganı, vurgu rengi, logo, sezon, özel masa etiketi ve sıfırlama | GEÇ |
| Varsayılan dil yeni ziyaretçi | GEÇ |
| Garson/hesap çağrıları ve servis kuyruğu: İşlemde/Çözüldü | GEÇ |
| Kayıp garson yanıtı aynı talep ID/key | GEÇ (düzeltme) |
| Gecikmiş sezon verisinde marka formu güvenli yükleme | GEÇ (düzeltme) |
| Servis gönderimi sırasında iki düğme kilitli | GEÇ |
| EN kasa siparişi ve özgün TR mutfak kaydı/kod | GEÇ |
| QR bağlamı, Premium bağlantıları ve QR olmadan servis yok | GEÇ |
| Hesap isteğinde kayıp yanıt sonrası aynı kayıt; bilinçli yeni istek farklı kayıt | GEÇ |
| Geçersiz QR servis çağrısı uyarısı | GEÇ |

## Düzeltmeler

- Sold-out değişikliği başarısız olunca refresh hata mesajını silmekteydi. Uyarı refresh sonrasında görünür; yeni işlem sırasında düğmeler kilitli, başarılı tekrar uyarıyı temizler.
- Garson/hesap istekleri, cevap kaybında her tekrar için yeni idempotency key üretiyordu. Aynı türde bekleyen başarısız isteğe aynı key, eşzamanlı gönderim koruması; başarıdan sonra bilinçli yeni çağrı yeni key alır. Dil değişiminde önceki onay/hata metni de yeni dilde görüntülenir; geçersiz QR için anlaşılır mesaj.
- Marka formu sezon/etiket verileri yüklenmeden düzenlemeye açılıyordu. Tüm veri geldikten sonra görünür; kaydetmede alanlar kilitli, başarılı yenilemeden sonra başarı durumu. Gerçek kontrollü gecikme ile doğrulandı.

İlk çalışma 10/12 (stok ve garson retry başarısız), ayrı gecikme testi formun erken açıldığını gösterdi. Son çalışma 14/14 + 2 ek senaryo. İlk ekranlar saklandı. API 56/56, Domain 13/13, Menu-core 7/7, toplam 76; API/Guest/Operator typecheck, Guest/Operator build, 17 migration ve offline snapshot GEÇ. Migration yok.

## Kanıtlar

- [62 sayfalık PDF](evidence/round2/TellBoss-05-Premium-Cafe.pdf)
- [61 orijinal ekran ve test betikleri ZIP](evidence/round2/TellBoss-05-Ekran-Goruntuleri.zip)
- Yerel ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-05-premium-cafe/`.

Yeni sentetik pilot, gerçek katalog import ve publish, gerçek PostgreSQL/API ve mobil/masaüstü Chromium kullanıldı. Logo kontrollü test SVG yanıtıdır; harici CDN, fiziksel QR kamera, gerçek ödeme ve gerçek saha onayı yapılmadı. Sadakat ve geri bildirim ayrıntıları kendi bölümlerinde. Üretim ve main değişmedi.

Sıradaki: 06 Premium Hotel.
