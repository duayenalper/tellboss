# Yeni test turu — 03 Plus Cafe Sipariş Yönetimi

**Sonuç:** 21/21 gerçek tarayıcı senaryosu GEÇ (17 müşteri/Operator + 4 katalog yayını). 67 ekran görüntüsü: 64 son test durumu, iki ilk hata ve bir önceki QR etiket görünümü. 10 Aralık 2026.

| Test | Sonuç |
| --- | --- |
| Personel giriş: boş, hatalı, doğru | GEÇ |
| Plus Operator menü paket sınırı | GEÇ (düzeltme) |
| T1 QR etiketi, üç ürün, iki kategori, boş sepet | GEÇ |
| Üç ürün ekleme, artırma, azaltma, çıkarma, sıfır sepet ve toplam | GEÇ |
| Operator canlı SSE mutfak tahtası | GEÇ |
| T1 gerçek sipariş, aynı müşteri/tahta kodu, not ve miktar, Hazırlanıyor → Hazır → Tamamlandı, Yenile ve Yeni sipariş | GEÇ |
| T2→T3 rota değişimi, sepet/not sıfırlama, T3 sipariş/iptal | GEÇ |
| Yeni sipariş iptal | GEÇ |
| QR eksik ve geçersiz nokta uyarısı | GEÇ |
| Bar kasa QR, API yanıt kaybı, aynı idempotency key ve tek sipariş | GEÇ |
| Gönderilirken tüm sepet kontrolleri kilitli, çift işlem engeli | GEÇ |
| SSE kesintisinde gerçek 12 saniye poll, manuel yenilemesiz yeni sipariş | GEÇ |
| Durum geçişi ağ hatası, uyarı korunur, tekrar, Hazır durumda iptal | GEÇ (düzeltme) |
| İptal ağ hatası, uyarı ve tekrar | GEÇ |
| Tahta alt bağlantıları, kuyruk, Yenile, Hesap değiştir | GEÇ |
| Geri bildirim formu açma ve aynı masa QR bağlamına dönüş | GEÇ |
| Çıkış ve oturumsuz tahta yeniden açılışı | GEÇ |
| Gerçek yeni menü yayını sonrası eski Menemen fiyatı reddi | GEÇ |
| Gerçek yeni menü yayını sonrası eski Espresso (tükendi) reddi | GEÇ |
| Güncel katalog: Menemen 190 TL, Espresso tükendi ve ekleme düğmesi yok | GEÇ |
| Sentetik yayın rollback: önceki 160 TL ve Espresso geri geldi | GEÇ |

## Bulunan ve giderilen eksiklikler

1. Plus yönetim ana ekranında Premium-only Tükendi, Günün fırsatı, Marka & sezon bağlantıları görünüyordu. Mevcut plan API'sinin gerçek feature flag'leri üzerinden menü görünürlüğü düzenlendi; yetki sistemi değişmedi. Plus'ta yalnız geçerli bağlantılar, Hotel/Standart'ta ilgili özellikleri olmayan bağlantılar gizlenir.
2. Bağlantı kesilirken durum geçişi veya iptal başarısız olsa da tahta yenilemesi hata mesajını temizliyordu. İşlem hatası ayrı state olarak tutulur; otomatik yenileme silmez, başarılı tekrar veya manuel yenileme temizler. Gerçek tarayıcıda iki ayrı ağ kesintisi/tekrar.
3. Plus QR menüsünde genel masa sözcüğü vardı; gerçek hizmet noktası temel etiketi (T1, T2, T3, Bar) başlıkta gösterilir. Özel misafir etiketi yalnız mevcut Premium `table_labels` hakkıyla kullanılmaya devam eder. API e2e temel etiket + özel etiket sınırını doğrular. Tahtanın Cafe bağlantısı da Oda istekleri yerine İstekler oldu.

İlk çalıştırma 14/16; iki hata tespit edildi ve ilk ekranlar saklandı. Düzeltme sonrası 17/17 ve ayrıca 4/4 katalog senaryosu. API 56/56, Domain 13/13, Menu-core 7/7 (toplam 76); API/Guest/Operator typecheck, Guest/Operator build, offline snapshot, Prisma 17 migration GEÇ. Yeni migration yok.

## Kanıtlar

- [68 sayfalık, tek tek ekran görüntülü müşteri test raporu](evidence/round2/TellBoss-03-Plus-Cafe.pdf)
- [67 ayrı ekran görüntüsü ve test betikleri ZIP](evidence/round2/TellBoss-03-Ekran-Goruntuleri.zip)
- Ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-03-plus-cafe/`.

Yeni sentetik Plus Cafe pilotu gerçek PostgreSQL + gerçek browser UI üzerinden kullanıldı; önceki pilot verileri silinmedi. Katalog değişikliği mevcut founder import ve publish komutlarıyla yalnız sentetik pilotta oluşturuldu, eski menüye rollback edildi. Fiziksel kamera taraması yerine QR hedef adresi açıldı. Gerçek ödeme, gerçek e-posta, saha ve production dağıtımı yapılmadı. İşletme geri bildirim yönetimi bölüm 07'de, abonelik bölüm 09'da ayrı incelenecek; yeni sipariş onayı canlı misafir takip ekranı değildir.

Sıradaki 04 — Plus Hotel oda talepleri ve departman yönetimi.
