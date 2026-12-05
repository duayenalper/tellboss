# R5-FINAL · Müşteri demosuna teknik hazırlık

- Aday ve sınanan kod: `f7a6440d55adcd96ee2a4ea6cf5e2f243097b5c1`, yerel `v2`; başlangıç çalışma ağacı temiz.
- 05.12.2026, izole `tellboss-staging-r5-final` Compose PostgreSQL projesi, ayrı DB ve volume; staging yapılandırması, üretim derlenmiş API/web, yerel HTTPS ve ayrı Chromium oturumları (1280×900, 390×844). Sentetik seed ve bootstrap yalnız bu DB'de. Seed A kontrolü ve işletmeci tarafından yeni kurulan bağımsız R5 B kabul oteli kullanıldı; seed'in diğer oteli kabul için kullanılmadı. Günlük veritabanına yazılmadı.
- `pnpm db:generate`, `pnpm db:migrate` (28 migration), `pnpm build`, API /ready ve web /version (aynı aday SHA) geçti. Yönetici ve personel işlemleri normal web ekranlarında; işletmeciye ait teklif, tahsilat ve ilk davet mevcut CLI ile; SQL yalnız kanıt sayımları için.

## Altı senaryo

| Senaryo | Gözlem |
|---|---|
| 1 · İlk davet, kuruluma devam | B yönetici daveti kabul edildi; kullanılmış davet tekrarında mevcut hesapla giriş önerildi, ikinci üyelik doğmadı. Ayarlar doğru B otelinde açıldı; 304 kaydı başka dar tarayıcı oturumunda tamamlanmış göründü. Bekleyen ekip daveti uygun alıcı sayılmadı. A yöneticisi B resepsiyon rolüyle ayarlara erişemedi; A'ya dönünce yönetici ayarları geri geldi. |
| 2 · Odadan çözüme | B'de yeni ekip oluşturuldu, Havlu birincil departmana bağlandı ve personel daveti kabul edildi. 304 için tek QR, önizlemede etkin hedef R5 Ekip. Kartın tarayıcı yazdırma PDF'si oluşturuldu, yeniden açılış aynı anahtarı verdi. 390px misafir EN formundan gerçek havlu talebi; departman görevlisi normal dar kuyruktan üstlendi, detayda çözüm mesajı/iç not yazdı. Aynı takipte çözüm mesajı görüldü, iç not görünmedi. |
| 3 · Eksik ayar ve kurtarma | Personel yokken misafir formunda talep kabul eden kategori yok mesajı ve resepsiyon yönergesi; davet bekliyor. Resepsiyon daveti kabul edilince yedek, departman daveti kabul edilince birincil hedef çalıştı. CSV 304/305 ilk aktarımda 1, tekrarda 0 yeni kayıt. A açık talebi/QR çalışmaya devam etti. |
| 4 · Opsiyonel kurallar | İlk çözülen B talebinde hedef/deadline yok, otomatik kapanış kapalı. Ardından Istanbul saat dilimi, 23:00–07:00 gece vardiyası ve yetkili muhatap, örnek 1/2 dk hedefler, bekleme hariç politika, iki gecikme alıcısı ve 1 dk otomatik kapanış ayarı normal web'den kaydedildi. İlk talebin hedefleri ve kapanış koşulu değişmedi; yeni işte 1/2 hedefleri görüldü. İşleyici ve yaşam döngüsü kanıtı aşağıda. |
| 5 · Ticari ve saha sınırı | Sentetik demo talebi → işletmeci B'ye bağlı teklif v1 → yönetici kapsamı, 10/20 TRY tutar ve destek koşulunu gördü ve kabul etti; ücretli hak oluşmadı. İşletmeci dönem/30 TRY teyidi sonrası ayrı hizmet hakkı, ödeme geçmişi, yenileme ve inceleme isteği göründü; iç ödeme referansı yok. B destek kaydı, onay bekleyen destek koşulu, B JSON veri çıktısı (2 oda, 4 departman, 2 talep, 4 olay; A kimliği yok) görüldü. Ana/yedek irtibat kaydedildi, pilot v1 onayı ve v2 yeniden onay gereği / v1 geçmişi ekranda görüldü. |
| 6 · Gösterim ve izolasyon | Yönetici masaüstü/dar ayarlar, klavye odağı ve 390px yatay taşma yok; misafir TR/EN ve personel dar akışı kullanıldı. A 304 kartı aynı bağlantıyla doğru otel/oda ve kategori açtı, A kuyruğu çalıştı; B ekip adı A kuyruğunda görünmedi. |

## Tamamlayıcı kanıtlar

- R5.Y1.A1–A2: mobil personel ana ekranındaki Otel Ayarları bağlantısı ve üyelik ekranı kullanıldı. B'deki resepsiyon oturumundan A'nın önceden görülen talep detayına geçişte kapsam dışı uyarısı çıktı; içerik görünmedi.
- R5.Y2.A1–A2: önizleme öncesi/sonrası talep ve QR sayıları eşit. Varsayılan EN ve sentetik resepsiyon yönergesi kaydedildi, kart anahtarı değişmedi; yeni misafir oturumunda İngilizce ve yönerge görüntülendi. A ve yeni B'de birer aktif kart var. B'nin 305 telefon/klima kaydı resepsiyonun normal girişinden açıldı. İlk B havlu işinde DB'de birer OPENED, CLAIMED, RESOLVED olayı var.
- R5.Y3.A1–A2: yeni açık işte ilk üstlenme eşiği ve ikinci kademe gerçekten zamanla aşıldı; iki işleyici tekrar çalıştırıldı, CLAIM_LATE için kademe başına 1 teslim işi / 1 kutu kaydı. Çözüm hedefi uyarıları ayrı tür olarak tutuldu. Vardiya sorumlusu aktif gecikmeleri, yönetici yükseltmeyi gördü. Aynı işte 1 bekleme başlangıcı, 1 devam, 1 itiraz, 1 yeniden üstlenme, 2 çözüm ve 1 otomatik kapanış olayı; süre dolunca takip ekranında Kapalı. Ayrı iş misafir onayıyla kapandı (1 CLOSED_APPROVED); gecikme kutusunda aktif uyarı kalmadı. Eski hedefi olmayan B işi çözüldü olarak kaldı. Süreler sadece sentetik test değeridir.
- R5.Y4.A1–A2: teklif kabulü ve dönem hakkı ayrıldı; B dışa aktarımında anahtar/parola/oturum alanı yok. Pilot onay geçmişi v1 onaylı, v2 teyit bekliyor. Destek ve otel irtibatları ayrı. Önceki R4 ödeme yarışları, ayrılış ve restore kanıtları [R4-FINAL](R4-FINAL.md) içinde, bu oturumda tekrarlanmadı.
- OpenAPI `pnpm contracts:check` geçti. Kritik ürün bulgusu çıkmadı; tarayıcı otomasyonunda navigasyonun tamamlanmasını bekleme, güncel takip görünümünü yenileme ve ayrı uyarı türlerini sayma kontrolleri ayarlandı. Ürün kodu değiştirilmedi.

## Adım bazında sonuç

| Adım | Durum | Senaryo |
|---|---|---|
| R5.Y1.A1 | DOĞRULANDI | 1, 6 |
| R5.Y1.A2 | DOĞRULANDI | 1, 3 |
| R5.Y2.A1 | DOĞRULANDI | 2, 3 |
| R5.Y2.A2 | DOĞRULANDI | 2, 3 |
| R5.Y3.A1 | DOĞRULANDI | 4 |
| R5.Y3.A2 | DOĞRULANDI | 4 |
| R5.Y4.A1 | DOĞRULANDI | 5 |
| R5.Y4.A2 | DOĞRULANDI | 5, 6 |

**R5-FINAL: GEÇ — sentetik müşteri demosuna teknik olarak hazır.** Başlatma: repo kökünden `scripts/device-rehearsal.sh start https://<erişilebilir-adres>/`; bağımsız ilk yönetici ve normal ekran sırası [demo yönergesinde](../pilot/sinirli-kullanim.md#r5-müşteri-demosu--sentetik-normal-ekranlar). Bu komutun erişilebilir HTTPS adresi işletmeciye aittir; bu kabul oturumunda izole yerel staging kullanıldı, gerçek cihaz veya harici yayın yapılmadı. R3 fiziksel kart/telefon, gerçek kapsam/uyarı/vardiya ve yönetici kararı; R4 işletme onayı, gerçek yayın ve ödeme açık kalır. GitHub Actions sonucu gözlenmedi.
