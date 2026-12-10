# Yeni test turu — 08 Sadakat

**Sonuç:** 14/14 gerçek tarayıcı senaryosu GEÇ; 61 ekran kanıtı (59 son durum, 2 ilk tur). 10 Aralık 2026.

| Senaryo | Sonuç |
| --- | --- |
| Premium Hotel portal, isteğe bağlı üyelik, TR/EN, e-posta doğrulaması, bekleyen form kilidi | GEÇ |
| Premium Hotel console OTP ve hoş geldin damgası | GEÇ |
| Hotel günlük check-in, ikinci check-in ve oturum devamlılığı | GEÇ |
| Menü ziyareti, visit.opened ve oda QR bağlamı | GEÇ |
| Tamamlanan oda siparişi +1 damga / +10 puan | GEÇ |
| İptal edilen sipariş ödül kazandırmaz | GEÇ |
| Üyeliksiz sipariş tamamlanır, bağlı hesaba ödül eklenmez | GEÇ |
| İngilizce bağlı hesap ekranı | GEÇ |
| Çıkış başarısızlığında görünür uyarı ve başarılı tekrar | GEÇ |
| Tekrar giriş: bakiye korunur, hoş geldin damgası tekrarlanmaz | GEÇ |
| Premium Cafe console OTP ve hoş geldin | GEÇ |
| Cafe günlük check-in, ikinci check-in ve oturum devamlılığı | GEÇ |
| Tamamlanan Cafe siparişi +1 damga / +10 puan | GEÇ |
| Plus plan sadakat kapalı, menü kullanılabilir | GEÇ |

## Düzeltmeler

İlk tur 12/14: çıkış isteği ağ hatasında yutuluyor ve başarılı çıkış ekranı gösteriliyordu; sonraki tekrar giriş senaryosu da bu nedenle tamamlanamadı. Guest API çıkış çağrısı artık sonucu kontrol ediyor. Başarısız çıkış uyarısı ve başarılı tekrar doğrulandı. OTP gönderme/doğrulama ve check-in/çıkış eşzamanlı işlem koruması, e-posta/kod alanları beklerken kilitli; hata metinleri erişilebilir. Kod isteme öncesi ağ kesilmesi, e-posta korunması, e-postayı değiştirme ve tekrar doğrulama gerçek tarayıcıda kontrol edildi.

Ödül hesabı iki ayrı Premium pilotta gerçek PostgreSQL/API ve mutfak tahtasından tamamlanan siparişle doğrulandı. Bakiye 1/0 (hoş geldin) → 2/0 (check-in) → 3/10 (tamamlanan bağlı sipariş). İptal ve üyeliksiz sipariş bakiye değiştirmedi. Hesap oturumu isteğe bağlıdır; tüketici ödeme veya ödül harcama özelliği eklenmedi. API/DB şeması ve plan kapsamı değişmedi.

API 56/56, Domain 13/13, Menu-core 7/7; toplam 76 otomatik test. API/Guest/Operator typecheck, Guest/Operator build GEÇ. 17 migration güncel.

## Kanıt

- [73 sayfalık PDF](evidence/round2/TellBoss-08-Sadakat.pdf)
- [61 ekran ve test betikleri ZIP](evidence/round2/TellBoss-08-Ekran-Goruntuleri.zip)
- Ham kanıt: `/workspace/tellboss-ops/customer-tests/ROUND2-08-loyalty/`.

Sentetik test hesapları; OTP yalnızca yerel console transport ile alındı, gerçek posta/SMS teslimi yapılmadı. Kod ve oturum tokenları rapora dahil edilmedi. Fiziksel QR kamera, saha kabulü ve üretim dağıtımı yapılmadı.

Sıradaki: 09 — Abonelik ve Ödeme Yönetimi.
