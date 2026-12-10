# Bağımsız stabilite turu — 10 Aralık 2026

Kaynak başlangıcı: `7182298` (anahtarsız menü paketi). Yeni tarayıcı oturumları, yeni sentetik pilotlar ve gerçek yerel API/PostgreSQL. Önceki sonuçlar kullanılmadı; ekran alınmadı.

| Bölüm | Sonuç |
| --- | --- |
| 01 Standart QR Menü | 19/19 |
| 02 Marketing ve Menü Aracı | 25/25 + 48/48 CTA |
| 03 Plus Cafe | 21/21 |
| 04 Plus Hotel | 15/15 |
| 05 Premium Cafe | 16/16 |
| 06 Premium Hotel | 14/14 |
| 07 Geri Bildirim | 11/11 (tarih testi tekrar) |
| 08 Sadakat | 14/14 |
| 09 Abonelik ve Ödeme | 14/14 |
| Toplam | 149/149 |

Ek anahtarsız paket uçtan uca: gerçek PDF menü aracı indirmesi, önizleme ve private key olmayan ortamda CLI import (4 ürün), taslak mevcut yayını değiştirmedi, yetkili yayın, 95 TL/TR-EN/görsel ve mutfak siparişi GEÇ.

## Tespit ve düzeltme

- İlk geri bildirim tarih testi sabit 10 Aralık filtresiyle başarısız oldu: işletmenin Europe/Istanbul yerel tarihi gece yarısını geçmişti. Gerçek kayıt tarihinden saat dilimiyle hesaplanan 11 Aralık, ters tarih, boş sonuç, temizle ve yenile testleri geçti. Ürün tarih filtresinde hata tespit edilmedi.
- Founder seed tek URL segmenti olmayan işletme kodunu kabul ediyordu. İki sentetik işletmede oluşturulan QR menüsü açılmadı. Yeni işletme oluşturulmadan önce ASCII harf/rakam ve tire/alt çizgiden oluşan tek URL segmenti kontrolü eklendi. Geçersiz kod `invalid_venue_slug` ile kayıt öncesi reddedilir. Beş birim senaryosu, gerçek founder CLI reddi ve yeni geçerli pilot QR menüsü geçti. Eski sentetik kayıtlar silinmedi; mevcut işletme kodları değiştirilmedi.

## Son regresyon

Düzeltme sonrasında `prove-product-regression.sh --local-demo` çıkış kodu 0, `product_regression_ok`. Domain 13/13, Menu-core 12/12, API 64/64, toplam 89 otomatik test; API/Guest/Operator typecheck, Guest/Operator/Marketing build, 17 Prisma migration, dört pilot smoke, billing sync, offline snapshot ve sağlık kontrolleri geçti. Gerçek tarayıcı offline yeniden yükleme ayrıca geçti.

Yerel ham sonuçlar: `/workspace/tellboss-ops/customer-tests/STABILITY-1796937209/`. İlk tarih hatası ve geçersiz slug sonuçları korunmuştur. Ekran görüntüsü yoktur; iki PNG sadece menü aracı için sentetik girdi dosyasıdır.

Sınırlar: gerçek iyzico ödeme, e-fatura, dış e-posta/SMS, CDN, fiziksel QR kamera, saha kabulü ve üretim dağıtımı yapılmadı. Eski şifreli dosyaların gerçek eski özel anahtarı yerelde bulunmuyor; yeni format anahtar gerektirmiyor. Mevcut müşteri verisi kullanılmadı; main değişmedi.
