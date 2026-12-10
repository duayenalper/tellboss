# Yeni test turu — 01 Standart QR menü

**Sonuç:** 19/19 senaryo GEÇ (10 Aralık 2026). 34 gerçek tarayıcı ekran görüntüsü: 33 başarılı durum, 1 ilk başarısız PWA kanıtı.

| # | Test | Sonuç | Ekran kanıtı |
| --- | --- | --- | --- |
| 1 | QR hedefi: hesapsız Sahil Demo menü | GEÇ | 01–02 |
| 2 | Dört ürün, fiyat, açıklama | GEÇ | 03 |
| 3 | İçecek ve Yiyecek düğmeleri ayrı ayrı | GEÇ | 04–05 |
| 4 | Limonata tükendi etiketi | GEÇ | 06 |
| 5 | Standart görünür düğme/bağlantı envanteri | GEÇ | 07 |
| 6 | Geri bildirim bağlantısı ve tüm form kontrolleri | GEÇ | 08 |
| 7 | Boş mesaj ve geçersiz e-posta engeli | GEÇ | 09–10 |
| 8 | 1–5 puan düğmeleri ve seçim kaldırma | GEÇ | 11–16 |
| 9 | Formdan menüye dönüş | GEÇ | 17 |
| 10 | Anonim puansız gerçek geri bildirim | GEÇ | 18–19 |
| 11 | 5 puanlı, sentetik e-postalı gerçek geri bildirim | GEÇ | 20–21 |
| 12 | API kesintisi: menü, kategori, form hata mesajı | GEÇ | 22–24 |
| 13 | Geçersiz/yayınlanmamış menü adresi | GEÇ | 25 |
| 14 | Masaüstü görünüm | GEÇ | 26 |
| 15 | Gerçek PWA, ağ tamamen kapalıyken reload ve kategori | GEÇ (düzeltme sonrası) | 27–29 ve ilk hata |
| 16–19 | Standart portal, oda servisi, oda isteği, sadakat kapalı ekranları ve menüye dönüş | GEÇ | 30–33 |

## Bulunan ve giderilen eksiklik
İlk PWA tam çevrimdışı yeniden yükleme başarısızdı. Snapshot menü isteklerinde `?c=...` checksum sorgu parametresi var; eski Workbox regex'i yalnız `.json` ile biten tam URL'yi eşliyordu. `apps/guest/vite.config.ts` kuralı aynı origin ve pathname üzerinden eşleyecek şekilde düzeltildi; checksum bazlı URL anahtarı korundu. Yeni build, typecheck, statik offline kanıtı ve yeni Chromium context'te gerçek servis worker + ağ kapalı reload/kategori testi geçti. İlk başarısız ekran ve log saklandı; hata gizlenmedi.

## Kanıtlar
- [35 sayfalık ekran ekran PDF](evidence/round2/TellBoss-01-Standart-QR-Menu.pdf)
- [34 orijinal PNG ve test betikleri ZIP](evidence/round2/TellBoss-01-Ekran-Goruntuleri.zip)
- Ham sonuçlar: `/workspace/tellboss-ops/customer-tests/ROUND2-01-standard-qr/`.
- Fiziksel telefon kamerası kullanılmadı; QR hedef adresi doğrudan yerel mobil Chromium'da açıldı. Gerçek posta teslimatı test edilmedi (console yerel taşıyıcı). Yerel sentetik geri bildirimler gerçek API/DB'ye gönderildi. Üretim ortamı değişmedi.
- Mobil ekran: 390×844 CSS px; masaüstü: 1440×900. Native form geçerlilik kontrolleri tarayıcı validity ile doğrulandı.
- Sıradaki bölüm 02: Marketing sitesi ve menü oluşturma aracı; kullanıcı onayıyla devam.
