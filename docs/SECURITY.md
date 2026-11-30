# Tellboss 2.0 güvenlik ve veri görünürlüğü

Bu belge otellerin, personelin ve misafirlerin erişim sınırları için planlanan davranışı tanımlar. Uygulama ve doğrulama durumu [ROADMAP](../ROADMAP.md) üzerinden izlenir.

## Kimin adına işlem yapılıyor?

| Bağlam | Sunucunun doğrulayacağı kapsam | İlgili adım |
|---|---|---|
| Oda QR'ı | Aktif karttan oteli ve odayı çöz. Geçersiz kartta otelin resepsiyona yönlendirme akışını göster. | R1.Y2.A2 |
| Misafir takibi | Süreli ve iptal edilebilir anahtarı tek talebe çöz. Sadece misafire açık durum ve açıklama alanlarını döndür. | R1.Y3.A2, R1.Y4.A2 |
| Personel | Doğrulanmış kimlik, seçili otelde aktif üyelik, rol ve bölüm yetkisini işlem anında denetle. Üyelik kaldırıldığında erişimi kapat ve açık işin sonraki sahibini tanımla. | R1.Y1.A1–A2, R2.Y1.A1 |
| Otel yöneticisi | Kendi otelinin yönetim, üyelik, rapor ve veri teslimi işlemlerini kapsama bağla. | R2.Y3.A2, R4.Y1.A2 |
| Tellboss desteği | Müşteri içeriğine erişim gerektiren bir destek işleminde yetki kapsamı, zaman sınırı ve işlem kaydı belirle. | R4.Y1.A2, R4.Y3.A1 |

Liste, tek kayıt, yazma, rapor, dışa aktarım ve arka plan işi aynı otel sınırını uygular. Otel, oda, talep, kuyruk ve personel arasındaki ilişkiyi sunucu ile veri katmanı birlikte korur. Takip görünümü, iç not ve personel detaylarından bağımsız bir yanıt sözleşmesi kullanır.

## Pilot ve ticari kullanım

R3.Y1.A1 pilot ve staging ortamlarının gizli değerlerini ve dağıtım kimliğini ayırır. R3.Y1.A2 olay kayıtlarından hassas içeriği ayıklamayı, otel verisinin dışa aktarım/silme yolunu, yedekleme ve geri yükleme sorumluluğunu kapsar. Gerçek saklama süreleri, kurtarma hedefi ve yetkili kişiler pilot otel ile işletme kararına bağlanır. Otel kapanışında veri teslimi, erişimin kapatılması ve silme takvimi R4.Y1.A2'de izlenir.

## FINAL kanıtları

- **R1-FINAL** iki sentetik otelde üyelik kapsamını, iptal edilmiş oda QR'ını ve tek talebe ayrılmış misafir takibini doğrular.
- **R3-FINAL / PİLOT-GİRİŞ** seçilen pilot sürümüyle iki otelin ayrımını, gerçek telefonda basılı kart akışını ve açık işleri olan yedeğin boş ortama geri gelmesini teyit eder.
- **R4-FINAL** ikinci otelin bağımsız kurulumunu, müşteriye kendi verisinin teslimini ve hizmet kapanışını gözler. Oteller arası veri görünürlüğü veya kurtarılamayan pilot verisi ilgili sürümün kabulünü durdurur.

FAST aşamasında işlevsel kanıtlar ilgili FINAL'a kaydedilir. Kapanış kapsamları ve karar sahipleri [ana planda](MASTER-PLAN.md) tanımlanır.
