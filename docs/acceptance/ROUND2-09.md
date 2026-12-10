# Yeni test turu — 09 Abonelik ve Ödeme Yönetimi

**Sonuç:** 14/14 gerçek tarayıcı senaryosu GEÇ; 72 ekran kanıtı (69 son durum, 3 ilk tur). 10 Aralık 2026.

| Senaryo | Sonuç |
| --- | --- |
| İlk yüklemede ticari işlem kontrolleri kilitli | GEÇ |
| Yükleme hatası, güvenli kilit ve Yenile | GEÇ |
| Standart Cafe, yalnız menü ve geri bildirim | GEÇ |
| Kısa denetim notu ve aynı plan doğrulaması | GEÇ |
| Standart → Plus Cafe ve sipariş özellikleri | GEÇ |
| Plus → Premium Cafe, görünür Premium özellikleri | GEÇ |
| Trial, active, past_due, cancelled; ticari/feature ayrımı | GEÇ |
| Negatif, üç ondalık, boşluk, bilimsel gösterim ve taşan tutar | GEÇ |
| 4999 TL, 95,50 TL ve 0,01 TL manuel fatura | GEÇ |
| Manuel ödendi kaydı ve tarih | GEÇ |
| Bekleyen fatura formu kilidi, gönderim öncesi kesinti ve tekrar | GEÇ |
| Plan geçmişi, yenileme, mobil panel | GEÇ |
| Cafe düşürme ve ilk Plus planına dönüş | GEÇ |
| Hotel Plus → Premium → Plus, doğru özellikler | GEÇ |

## İlk tur ve düzeltmeler

İlk tur 10/13: ilk yükleme testinin tek GET varsayımı geliştirme modunda doğru değildi; ticari alanlar veri yüklenmeden de düzenlenebiliyordu. Form alanları tüm veriler gelene ve işlem bitene kadar kilitli, eşzamanlı gönderim koruması mevcut; başarısız yüklemede Yenile ve görünür uyarı var. Üç ondalık tutar eski arayüzde otomatik yuvarlanıyordu; yeni kuruş hesaplama en fazla iki ondalık basamak, negatif/boşluk/bilimsel gösterim ve DB int sınırı kontrolü yapar. Hata durumunda açıklayıcı mesaj ve taslak korunur. İlk hatalı sentetik kayıt silinmedi.

Ticari abonelik kaydı işletme özellik planını değiştirmez. Gerçek müşteri/ödeme işlemi yapılmadı; fatura ve ödendi yalnızca manuel test kayıtlarıdır. İki ayrı sentetik pilotun planları başlangıç Plus seviyesine geri getirildi. API, şema, plan hakları ve ticari sağlayıcı değişmedi. Gönderim öncesi ağ kesintisinde tek kayıt doğrulandı; sunucu kaydı sonrası kayıp yanıt için kalıcı fatura deduplikasyonu doğrulanmadı.

API 56/56, Domain 13/13, Menu-core 7/7; toplam 76 otomatik test. API/Guest/Operator typecheck, Guest/Operator/Marketing build, 17 migration ve billing sync smoke GEÇ. Vite büyük bundle uyarısı, build başarılı.

## Kanıt

- [80 sayfalık PDF](evidence/round2/TellBoss-09-Abonelik-Odeme.pdf)
- [72 ekran ve test betikleri ZIP](evidence/round2/TellBoss-09-Ekran-Goruntuleri.zip)
- Ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-09-billing/`.

Iyzico ödeme, banka işlemi, gerçek e-fatura, fiziksel QR ve saha kabulü yapılmadı. Üretim ve main değişmedi.

## Son ürün regresyon kapısı

`bash scripts/prove-product-regression.sh --local-demo` çıkış kodu 0, `product_regression_ok`. Domain 13/13, Menu-core 7/7, API 56/56, Prisma generate/migration status, API/Guest/Operator typecheck, Guest/Operator/Marketing build, guest offline snapshot (`guest_offline_ok`), dört izole pilot smoke, billing sync, health/live ve health/ready GEÇ. Ham yerel log: `/workspace/tellboss-ops/customer-tests/ROUND2-09-billing/final-regression.local.log` (yerel test OTP ve erişim bilgileri nedeniyle repo dışı).

Yeni test turu 01–09 tamam: 149/149 senaryo grubu, ek 48/48 CTA alt senaryosu; 713 kaynak ekran (ilk hata kanıtları dahil). Bu sonuç yerel mühendislik kabulüdür; gerçek ödeme, posta, CDN, fiziksel QR, saha ve üretim onayları ayrıdır.
