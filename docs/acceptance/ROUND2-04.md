# Yeni test turu — 04 Plus Hotel oda talepleri ve departman yönetimi

**Sonuç:** 15/15 gerçek tarayıcı senaryosu GEÇ; 71 ekran kanıtı (66 son durum, 5 ilk hata). 10 Aralık 2026.

| Senaryo | Sonuç |
| --- | --- |
| Oda 1201 QR, menu, fiyat, kategori, form, boş mesaj, menüye dönüş | GEÇ |
| Kat hizmetleri → HK | GEÇ |
| Teknik → TECH | GEÇ |
| Resepsiyon → FRONTDESK | GEÇ |
| Oda malzemeleri → HK | GEÇ |
| Diğer → FRONTDESK | GEÇ |
| Portal, oda servisi, sadakat pakette kapalı; eksik/geçersiz QR | GEÇ |
| İşletme sahibi ana menü ve bütün departmanlar | GEÇ |
| HK, TECH, FRONTDESK, tümü seçimi ve Yenile | GEÇ |
| Kat personeli, teknik agent, resepsiyon ayrı kuyruklar; İşlemde, Çözüldü, çıkış | GEÇ |
| Yanıt kaybından sonra aynı idempotency key, aynı talep ID'si | GEÇ |
| Gönderim sırasında tür/mesaj/Gönder kilitli | GEÇ |
| Durum geçişi bağlantı hatası, kalıcı uyarı, tekrar, işlemde iptal | GEÇ |
| 12 saniye poll ile yeni talep; açık talep iptal | GEÇ |
| Ana sayfaya dönüş ve çıkış | GEÇ |

## Düzeltmeler

- Görünür Türkçe etiket olsa da Tür dropdown erişilebilir adı beklenen şekilde bulunamıyordu; Tür ve Mesaj explicit erişilebilir isim aldı. Beş seçim ayrı kontrol edildi.
- Plus Hotel kuyruğunda yetkisiz Mutfak bağlantısı görünüyordu; mevcut plan feature kontrolüyle gizlendi (Cafe/Premium Hotel için geçerli özellik varsa görünür).
- Aynı misafir talebinin sunucu yanıtı kaybolduğunda yeni key üretiliyordu ve tekrar yeni talep oluşturuyordu. Aynı payload için aynı idempotency key, bekleyen işlem koruması ve form kontrol kilidi eklendi; gerçek kayıp yanıt ve tekrar aynı ID ile sonuçlandı.
- Başarısız durum geçişi uyarısı otomatik yenilemede siliniyordu; action error ayrı tutuluyor, başarılı işlem veya manuel yenileme temizliyor. Gerçek kesinti ve tekrar testi geçti.
- Form ve onay ekranında mevcut QR temel hizmet noktası etiketi gösteriliyor; Oda malzemeleri/Diğer etiketleri Operator tarafında Türkçeleştirildi.

İlk çalıştırma erişilebilir isim engeli nedeniyle erken durduruldu. İkinci çalışma 10/14, dört hata (üç ürün kusuru ve önceki kesinti rotası açık kaldığı için sonraki poll iptal testi); son yeni sentetik pilot 15/15. İlk hatalar ve sonuçlar saklandı. Önceki sentetik kayıtlar silinmedi. API 56/56, Domain 13/13, Menu-core 7/7; 76 teknik test, API/Guest/Operator typecheck, Guest/Operator build, 17 migration ve offline snapshot GEÇ. Yeni migration yok.

## Kanıtlar

- [72 sayfalık PDF](evidence/round2/TellBoss-04-Plus-Hotel.pdf)
- [71 orijinal ekran ve test betiği ZIP](evidence/round2/TellBoss-04-Ekran-Goruntuleri.zip)
- Yerel ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-04-plus-hotel/`.

Sentetik pilot ve personel hesapları normal yerel seed/davet akışıyla oluşturuldu; personel erişiminde gerçek tarayıcı oturumu kullanıldı. Fiziksel QR kamera taraması, gerçek e-posta ve saha onayı yapılmadı. Üretim değişmedi.

Sıradaki: 05 Premium Cafe (kampanya, stok durumu, garson/hesap, marka, çift dil).
