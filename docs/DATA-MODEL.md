# Tellboss 2.0 veri modeli

Bu kavramsal sözleşme R0.Y2.A2 için girdi sağlar. Alanların SQL türleri, Prisma adları ve migration'ların gerçek sürümleri uygulama adımında belirlenir. Görevlerin durumu [ROADMAP](../ROADMAP.md) içinde tutulur.

| Kayıt | İlişki ve korunacak anlam | Sahibi |
|---|---|---|
| Hotel, User, Membership | Kullanıcı kimliği ile oteldeki görevi ayrı kayıtlardır. Aynı kullanıcı iki otelde farklı rol ve bölüm kapsamına sahip olabilir. | R1.Y1.A1 |
| StaffInvitation, StaffSession | Davet otel, normalize e-posta, rol ve isteğe bağlı departman kapsamına bağlıdır; tek kullanımlı anahtar özeti, süre, kabul eden kullanıcı tutulur. Oturum kullanıcıya ve varsa seçili otele bağlıdır; anahtar özeti, süre, iptal tutulur. E-posta ve parola özeti User üzerinde, rol ve kapsam Membership üzerindedir. | R1.Y1.A1 |
| Room, Department, Category | Oda, bölüm ve kategori bir otele aittir. Oda kodu ve adlar PostgreSQL lower ile normalize edilen otel içi benzersiz anahtara sahiptir. Kategori birincil departmana bileşik otel/kimlik bağıyla bağlanır; departmandaki isReception tek otel yedeğini belirler. Pasifleştirme kimliği ve ilişkileri korur. | R1.Y2.A1 |
| RoomQr | Bileşik otel/oda ilişkisi; anahtar özeti, şifrelenmiş tekrar baskı değeri, oluşturma ve iptal zamanı ayrı kayıt. Oda başına en fazla bir iptal edilmemiş kart; yenilemede eski kayıt saklanır ve yeni kart aynı işlemde oluşturulur. | R1.Y2.A2 |
| Request, takip anahtarı | Talebin oteli, odası, açılış kanalı, kategorisi, hedef kuyruğu, dil, not, açılış zamanı ve OPEN durumu tutulur. R1.Y4.A1 ilk sorumlu, firstClaimedAt ve IN_PROGRESS durumunu ekler; R1.Y3.A2 tek-talep RequestTracking ilişkisini, updatedAt ve guestMessage alanlarını ekler. | R1.Y3.A1–A2, R2.Y3.A1 |
| RequestEvent | Açılış, sahiplenme, devir, bekleme, çözüm, kapanış ve yeniden açılmayı gerçekleştiği sırada kaydeder. Durum ve olay aynı veritabanı işlemine girer. | R1.Y4.A1–A2, R2.Y1.A1–A2 |
| Bildirim ve teslim durumu | Kaynak olay, eşik ve hedef sorumlu ile ilişki kurar. Teslim tekrarı aynı eşiği ikinci bir bildirime dönüştürmez. | R2.Y2.A2 |
| Hizmet hakkı ve ödeme kaydı | Müşteri, sözleşme dönemi, tahsilat teyidi ve iptal ayrı anlamlar taşır. Yineleme ek hizmet hakkı oluşturmaz. | R4.Y1.A2, R4.Y2.A2 |

## Operasyon tanımları (R1.Y2.A1)

- Kod/ad kenar boşluğu temizlenir, PostgreSQL lower ile karşılaştırılır; aynı otel ve tür içinde pasif kayıtlar dahil benzersizdir. Diğer otelde aynı kod/ad serbesttir. Benzersiz anahtar ve normalize değer tutarlılığı veritabanı kısıtlarıyla korunur.
- Department, Category ve Room kimlikleri sabittir. Kategori birincil departmanı ile Membership/StaffInvitation departmentId bileşik yabancı anahtarla aynı otele bağlanır. Önceki metin kapsamı korunur; migration metin kapsamlı kayıtları aynı oteldeki departmana bağlar. Ad düzenlense bile üyelik kimliği değişmez.
- Resepsiyon yedeği departmanın görünen adı değil, otel başına tek isReception işaretidir. Yalnız aktif hedef yönlendirmeye katılır. [Ortak yönlendirme](../apps/api/src/operation-routing.ts) R1.Y3.A1 talep açılışında kullanır; etkin hedef yoksa kayıt oluşturulmadan hata gösterilir.
- Pasif oda ve kategori QR/yeni talep seçimine girmez (R1.Y2.A2, R1.Y3.A1); pasif departman yeni talep hedefi olmaz. Mevcut eşleme, üyelik ve tarihçe kimlikleri silinmez. R1.Y3.A1 talep modeli oda/kategori/departman ilişkilerini korumalı bileşik otel yabancı anahtarıyla kurar; R1.Y4.A1–A2 mevcut işler üzerinde yetkili işlemleri, R2.Y1.A1.G1–G3 açık işin gerekçeli yeniden yönlendirme/devrini uygular.

## Talep açılışı ve tekillik (R1.Y3.A1)

- Request üzerindeki hotelId + roomId + requestKeyHash benzersizdir. İstemci anahtarının özeti saklanır; kategori, dil ve normalize edilmiş not (kenar boşlukları temizlenir, boş not null) değişmez açılış içeriğini oluşturur. Aynı geçerli oda bağlamına aynı anahtar/içerikle tekrar önceki openedAt onayını döndürür; farklı içerik 409 REQUEST_KEY_CONFLICT verir. Anahtar takip yetkisi değildir.
- QR çözümleme, kategori etkinliği, otel içi etkin yönlendirme ve Request + OPENED RequestEvent yazımı aynı seri hale getirilebilir transaction'dadır; çakışma/seri işlem yeniden denemesi aynı niyeti okur. Açılış olayının kısmi benzersiz indeksi talep başına en fazla bir OPENED olayı sağlar. Olay zamanı ilk açılış zamanına eşittir. Etkin hedef yoksa hiçbir kayıt oluşmaz.
- R1.Y3.A1 ilk OPEN/QR/OPENED değerlerini, R1.Y4.A1 IN_PROGRESS ve CLAIMED, R1.Y4.A2 RESOLVED durum/olay değerlerini ekler; sonraki paketler gerektiğinde sürümlü migration ile genişletir. Yeniden yönlendirmede ilk açılış içeriği, kimliği ve olay geçmişi korunur.

## Yazma kuralları

- Oluşturma işleminde otel, oda ve hedef kuyruk sunucu tarafından aynı kapsamda çözülür. Oda numarası ve departman adı otel bağlamında anlamlıdır.
- Bir talebin tek güncel sorumlusu olur. Atama değiştiğinde ilk üstlenme saati korunur. Eşzamanlı üstlenme ve tekrarlanmış gönderimde değişiklik ile olay birlikte tekilleştirilir.
- Talep kimliği vardiya veya departman devrinde sabit kalır. R1 geçişleri açık → işlemde → çözüldü şeklindedir. R2, bekleme, kapanış ve itiraz penceresinde yeniden açılmayı ekler. Önceki çözüm bilgisi geçmişte saklanır.
- İlk üstlenme, çözüm ve kapanış zamanları ayrı kavramlardır. Olay zamanı ortak standarda göre saklanır. Vardiya ve rapor dönemleri otelin saat diliminde yorumlanır.
- Gerçek veriyle kullanılan bir şemanın değişimi için genişletme, taşıma ve eski alanı kaldırma adımları sürümlenir. R3.Y1.A2'de geri yüklenen açık işlerle olay geçmişi birlikte kontrol edilir.

Misafire ve personele dönen görünümler için [güvenlik sözleşmesini](SECURITY.md), ilgili FINAL senaryoları için [ana planı](MASTER-PLAN.md) kullan.

- RequestTracking bileşik (hotelId, requestId) birincil anahtarıyla yalnız bir talebe bağlıdır. Benzersiz anahtar özeti, yeniden gönderim için şifreli anahtar, expiresAt ve revokedAt tutulur; önceki talepler migration ile korunur ve kendiliğinden takip erişimi kazanmaz. updatedAt ilk açılış zamanından doldurulur; guestMessage yalnız misafire açık metindir.

- R1.Y4.A1 sorumluyu ve olay aktörünü otel üyeliğine bileşik yabancı anahtarla bağlar. Sadece OPEN, sahipsiz ve ilk üstlenme zamanı olmayan talep koşullu güncellenir; IN_PROGRESS, firstClaimedAt, updatedAt ve CLAIMED olayı aynı seri işlemde kaydedilir. Kısmi benzersiz indeks bir ilk sahiplenme olayını sağlar. Aynı kişi tekrarında ilk zaman korunur; başka kişi güncel sahipliği kendi yetki sınırında okur.

- R1.Y4.A2 resolvedAt, ayrı internalNote ve guestMessage alanlarını kullanır. Kendi IN_PROGRESS talebini koşullu güncelleyen yetkili aktör, çözüm zamanı ve RESOLVED olayını aynı transaction içinde yazar; kısmi benzersiz indeks ilk R1 çözümünü tekilleştirir. Açılış ve ilk üstlenme zamanı değişmez; normalize edilmiş aynı mesaj/not tekrarı aynı kaydı döndürür, farklı içerik RESOLUTION_CONFLICT verir. R2 yeniden açma ve sonraki çözüm döngülerinde olay tekilliğini ilgili kapsamda genişletir.

- R2.Y1.A1: Request.version her sahiplik/çözüm değişiminde artar. ROUTED, REASSIGNED ve RECLAIMED olayları eski/yeni departman ve sorumlu kimliklerini ve görünen adlarını, aktör, zaman, gerekçe ve karar sürümünü saklar; ROUTED/REASSIGNED için benzersiz operationKey ile tekrar aynı olayda kalır. İlk CLAIMED tekilliği korunur; sonraki RECLAIMED sahiplik olayıdır ve firstClaimedAt değişmez. Talep kimliği, ilk kategori, kanal, openedAt ve takip ilişkisi korunur.

- R2.Y1.A2: Hotel.objectionWindowMinutes nullable; çözümde Request.objectionDeadline sabitlenir. Request.closedAt çözümden ayrıdır. WAIT_STARTED/WAIT_ENDED olay zamanı süre hesabına girdi; iç gerekçe ve açık mesaj ayrı saklanır. DISPUTED aynı talebi açar, resolutionCycle artar; eski RESOLVED olayının zaman/mesaj/not/son tarihi korunur. Çözüm tekilliği talep ve çözüm döngüsü bazındadır. CLOSED_APPROVED/CLOSED_AUTO koşullu sürüm geçişiyle tek olay yazar. previousRequestId aynı otel bileşik FK ve benzersiz indeks ile en fazla bir bağlı yeni kaydı garanti eder, kanal TRACKING olarak işaretlenir.

- R2.Y2.A1: Hotel.timeZone IANA adı, Category.priority seçili Normal/Yüksek, CategoryTimingPolicy bileşik otel/kategori/öncelik anahtarıyla bağımsız hedefler ve excludeWaiting kuralı tutar. Request açılışta priority, claimTargetMinutes, resolutionTargetMinutes, excludeWaiting değerlerini sabitler; legacy nullable alanlar migration ile geriye dönük doldurulmaz. request-timing.ts ilkClaimedAt ve WAIT_STARTED/WAIT_ENDED, RESOLVED/DISPUTED olay zamanlarından milisaniye hesabı üretir. İlk çözüm ve yeniden açılma aralıkları ayrı; toplam duvar saati, çalışma aralıkları ve hedefe sayılan süre farklı alanlardır.

- R2.Y2.A2 NotificationJob kaynak olay veya talep/hedef türü/çözüm dönemi/kademe/eşik tekil anahtarıyla saklanır. NotificationInbox iş/alıcı tekilliğine, otel üyeliği ve iş bileşik FK'larına sahiptir. Teslim durumu ve kutu satırları atomiktir; deneme sayısı, sonraki zaman, hata ve okundu ayrı alanlardır. Hotel.escalationDelayMinutes nullable, yeni Request açılışında sabitlenir. Eşik milisaniye BIGINT, hedef+ek süre; aktiflik ortak süre hesabından türetilir.

- R2.Y3.A1 Request.channel PHONE/IN_PERSON, openedByUserId seçili otelin Membership bileşik ilişkisi; açılış olayı aynı aktörü ve hedef departmanı taşır. Resepsiyon niyet anahtarı aktör/otel kapsamında benzersiz ve QR alanından ayrıdır. Kanal, oda ve ilk açılış değişmez. Kuyruk özeti son ROUTED/REASSIGNED olayından ve mevcut waitingReason/sorumludan türetilir.

- R2.Y3.A2 ManagerSnapshot kişi/otel üyeliğine bağlı, 10 dakika süreli sayaç seçim kimlikleri (kişisel mesaj veya takip anahtarı yok), yerel gün ve değerlendirme anını tutar. Güncel satır detayları yetki kapsamında tekrar okunur. Eski fotoğraflar yeni görüntüde temizlenir.
