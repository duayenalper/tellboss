# Ürün kapsamı ve otel işleyişi

Tellboss, misafir talebinin açıldığı andan sonuçlandırılmasına kadar hangi bölümde ve kimin sorumluluğunda olduğunu gösterir. İlk müşteri varsayımı, resepsiyon ile en az iki operasyon departmanının ayrı çalıştığı bağımsız bir oteldir. Vardiyada kaybolan taleplerin sıklığı, satın alma gerekçesi ve pilotun hedef değerleri sahada teyit edilecektir.

## Kullanıcıların beklediği sonuç

| Kullanıcı | Yaptığı iş | Görünen sonuç |
|---|---|---|
| Misafir | Odasının QR kartından üyeliksiz talep açar. | Kendisine verilen bağlantıda o talebin güncel durumunu ve misafire yazılmış açıklamayı görür. |
| Departman personeli | Kendi otel ve bölüm kuyruğundaki işi üstlenip sonucu kaydeder. | Güncel sahip ve vardiyadaki sıradaki iş bellidir. |
| Resepsiyon | Telefon veya yüz yüze gelen isteği oda adına girer. Kategorisi yönlendirilemeyen talepleri karşılar. | Misafirin geliş kanalı ile talebin sahibi aynı kayıt üzerinde izlenebilir. |
| Vardiya sorumlusu | İşi devreder, yeniden yönlendirir veya gecikmeye müdahale eder. | Yeni vardiyaya sorumlusu belirli açık işler kalır. |
| Otel yöneticisi | Kendi otelinin kullanıcılarını, odalarını, kurallarını ve raporlarını yönetir. | Kuyrukta bekleyen, geciken ve devredilen işleri aynı dönem ve otel kapsamında görebilir. |
| Tellboss işletmecisi | Müşteri kurulumu, hizmet hakkı, destek ve kapanış işlemlerini yürütür. | Yetkili işlem, kapsamı ve sonucu izlenebilir. |

## Ürünün olgunlaşma sırası

1. **R0 — Varsayımları netleştirme.** Havlu isteği ve klima arızası üzerinden iki farklı bölümün işleyişi ele alınır. Bugünkü kanal, vardiya değişiminde sorumluluk ve başarı ölçüsünün tanımı R0.Y1.A1'de belirlenir. Ayrıntılı geçiş ve alan görünürlüğü R0.Y1.A2'ye aittir.
2. **R1 — Gösterilebilir talep akışı.** Oda QR'ı → üyeliksiz form → doğru kuyruk → tek sorumlu → çözüm → misafir takibi. Oteller arası sınır ve aynı gönderimin tek kayıt üretmesi bu akışın parçasıdır.
3. **R2 — Vardiya işletimi.** Yanlış bölümdeki iş yeniden yönlendirilir, aynı bölümdeki iş devredilir. Bekleme, gecikme, resepsiyondan kayıt, itiraz ve kapanış yönetilir.
4. **R3 — Sınırlı pilot.** Otel yetkilisiyle kapsam ve gözlem dönemi kararlaştırılır. Vardiyada kullanım, ilk üstlenme, hedefte çözüm ve gereksiz çift kayıtlar incelenir. Teknik sorun, benimseme sorunu ve yetersiz gözlem farklı pilot kararları gerektirir.
5. **R4 — Ticari çıkış.** İkinci otelin kurulumu, tekliften hizmet hakkına geçiş, yenileme, destek ve veri teslimi yürütülür. Satışa hazır sürüm, gerçek yayın ve ilk ödeme ayrı kanıtlarla tarihlenir.

Misafir üyeliği, rezervasyon ve muhasebe ilk satış kapsamının dışındadır. Pilotun kanıtına bağlanan ürün genişlemelerinin koşulları [karar kaydında](DECISIONS.md) yer alır. Bu dosya ürün yönünü taşır. Uygulama durumu ve saha kanıtı [ROADMAP](../ROADMAP.md) üzerinde izlenir. Başlangıç planı için [ana haritaya](MASTER-PLAN.md) bakılır.
