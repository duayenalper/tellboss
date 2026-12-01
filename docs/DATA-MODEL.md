# Tellboss 2.0 veri modeli

Bu kavramsal sözleşme R0.Y2.A2 için girdi sağlar. Alanların SQL türleri, Prisma adları ve migration'ların gerçek sürümleri uygulama adımında belirlenir. Görevlerin durumu [ROADMAP](../ROADMAP.md) içinde tutulur.

| Kayıt | İlişki ve korunacak anlam | Sahibi |
|---|---|---|
| Hotel, User, Membership | Kullanıcı kimliği ile oteldeki görevi ayrı kayıtlardır. Aynı kullanıcı iki otelde farklı rol ve bölüm kapsamına sahip olabilir. | R1.Y1.A1 |
| StaffInvitation, StaffSession | Davet otel, normalize e-posta, rol ve isteğe bağlı departman kapsamına bağlıdır; tek kullanımlı anahtar özeti, süre, kabul eden kullanıcı tutulur. Oturum kullanıcıya ve varsa seçili otele bağlıdır; anahtar özeti, süre, iptal tutulur. E-posta ve parola özeti User üzerinde, rol ve kapsam Membership üzerindedir. | R1.Y1.A1 |
| Room, Department, Category | Oda, bölüm ve kategori bir otele aittir. Oda kodu ve adlar PostgreSQL lower ile normalize edilen otel içi benzersiz anahtara sahiptir. Kategori birincil departmana bileşik otel/kimlik bağıyla bağlanır; departmandaki isReception tek otel yedeğini belirler. Pasifleştirme kimliği ve ilişkileri korur. | R1.Y2.A1 |
| RoomQr | Bileşik otel/oda ilişkisi; anahtar özeti, şifrelenmiş tekrar baskı değeri, oluşturma ve iptal zamanı ayrı kayıt. Oda başına en fazla bir iptal edilmemiş kart; yenilemede eski kayıt saklanır ve yeni kart aynı işlemde oluşturulur. | R1.Y2.A2 |
| Request, takip anahtarı | Talebin oteli, odası, açılış kanalı, kategorisi, hedef kuyruğu, varsa sorumlusu ve güncel durumu tutulur. Süreli takip anahtarı yalnız bir talebe bağlanır. | R1.Y3.A1–A2, R2.Y3.A1 |
| RequestEvent | Açılış, sahiplenme, devir, bekleme, çözüm, kapanış ve yeniden açılmayı gerçekleştiği sırada kaydeder. Durum ve olay aynı veritabanı işlemine girer. | R1.Y4.A1–A2, R2.Y1.A1–A2 |
| Bildirim ve teslim durumu | Kaynak olay, eşik ve hedef sorumlu ile ilişki kurar. Teslim tekrarı aynı eşiği ikinci bir bildirime dönüştürmez. | R2.Y2.A2 |
| Hizmet hakkı ve ödeme kaydı | Müşteri, sözleşme dönemi, tahsilat teyidi ve iptal ayrı anlamlar taşır. Yineleme ek hizmet hakkı oluşturmaz. | R4.Y1.A2, R4.Y2.A2 |

## Operasyon tanımları (R1.Y2.A1)

- Kod/ad kenar boşluğu temizlenir, PostgreSQL lower ile karşılaştırılır; aynı otel ve tür içinde pasif kayıtlar dahil benzersizdir. Diğer otelde aynı kod/ad serbesttir. Benzersiz anahtar ve normalize değer tutarlılığı veritabanı kısıtlarıyla korunur.
- Department, Category ve Room kimlikleri sabittir. Kategori birincil departmanı ile Membership/StaffInvitation departmentId bileşik yabancı anahtarla aynı otele bağlanır. Önceki metin kapsamı korunur; migration metin kapsamlı kayıtları aynı oteldeki departmana bağlar. Ad düzenlense bile üyelik kimliği değişmez.
- Resepsiyon yedeği departmanın görünen adı değil, otel başına tek isReception işaretidir. Yalnız aktif hedef yönlendirmeye katılır. [Ortak yönlendirme](../apps/api/src/operation-routing.ts) R1.Y3.A1 tarafından talep açılışında kullanılacak; etkin hedef yoksa kayıt oluşturulmadan hata gösterilir.
- Pasif oda ve kategori QR/yeni talep seçimine girmez (R1.Y2.A2, R1.Y3.A1); pasif departman yeni talep hedefi olmaz. Mevcut eşleme, üyelik ve tarihçe kimlikleri silinmez. Talep modeli R1.Y3.A1'de eklenirken oda/kategori/departman ilişkileri korumalı yabancı anahtarla kurulacak; R1.Y4.A1–A2 mevcut işler üzerinde yetkili işlemleri, R2.Y1.A1.G1–G3 açık işin gerekçeli yeniden yönlendirme/devrini uygular.

## Yazma kuralları

- Oluşturma işleminde otel, oda ve hedef kuyruk sunucu tarafından aynı kapsamda çözülür. Oda numarası ve departman adı otel bağlamında anlamlıdır.
- Bir talebin tek güncel sorumlusu olur. Atama değiştiğinde ilk üstlenme saati korunur. Eşzamanlı üstlenme ve tekrarlanmış gönderimde değişiklik ile olay birlikte tekilleştirilir.
- Talep kimliği vardiya veya departman devrinde sabit kalır. R1 geçişleri açık → işlemde → çözüldü şeklindedir. R2, bekleme, kapanış ve itiraz penceresinde yeniden açılmayı ekler. Önceki çözüm bilgisi geçmişte saklanır.
- İlk üstlenme, çözüm ve kapanış zamanları ayrı kavramlardır. Olay zamanı ortak standarda göre saklanır. Vardiya ve rapor dönemleri otelin saat diliminde yorumlanır.
- Gerçek veriyle kullanılan bir şemanın değişimi için genişletme, taşıma ve eski alanı kaldırma adımları sürümlenir. R3.Y1.A2'de geri yüklenen açık işlerle olay geçmişi birlikte kontrol edilir.

Misafire ve personele dönen görünümler için [güvenlik sözleşmesini](SECURITY.md), ilgili FINAL senaryoları için [ana planı](MASTER-PLAN.md) kullan.
