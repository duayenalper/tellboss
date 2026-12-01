# Operasyon sorumluluğu · R4.Y3.A1

Otel yetkilisi /staff/hotel-management → **Destek ve müdahale kayıtları** (/staff/hotel-management/support) üzerinden seçili aktif otelin destek koşullarını, bildirimlerini ve zaman sıralı olaylarını görür. API /staff/hotel-management/support (GET), /open ve /confirm (POST) mevcut yönetici/otel kapsamını uygular. Otel işletmecisinin shell yetkisi diğer otelleri yönetme yetkisi olarak web rolüne verilmez. Erişim sorunu yaşayan veya oturumu olmayan otel adına yetkili Tellboss işletmecisi kaydı shell üzerinden açabilir.

## Destek koşulları

Gerçek kanal, saat, kapsam, öncelik ilkeleri ve sorumlu ayrı alanlardır; eksik alan “Belirlenmedi” görünür. approved=false, bütün alanlar dolu olsa bile müşteri taahhüdü değildir. Onay için tüm alanlar gerekir, otomatik varsayılan SLA veya yanıt süresi yoktur. Acil/Yüksek/Normal/Düşük bildirim etkisi etiketidir; yanıt garantisi değildir.

## İşletmeci komutları

Doğru ortamın yetkili shell'inde, migration ve API build sonrası mevcut otel yönetimi denetim kimliğiyle:

```sh
pnpm hotel:manage -- support-policy OTEL_ID operator@example.invalid /tmp/private/policy.json
pnpm hotel:manage -- support-open OTEL_ID operator@example.invalid /tmp/private/open.json
pnpm hotel:manage -- support-list OTEL_ID operator@example.invalid
pnpm hotel:manage -- support-update OTEL_ID operator@example.invalid /tmp/private/update.json
```

Girdi dosyaları repo dışında, yetkili özel dizinde saklanır. policy JSON: owner, scope, channel, hours, priorities (metin veya null), approved (boolean). open JSON: operationKey (her yeni niyet için benzersiz 16–100 karakterli anahtar), kind (OUTAGE, WRONG_ROOM, ACCESS, CHANGE), priority (LOW, NORMAL, HIGH, URGENT), impact (müşteriye açık etki). Aynı gönderim anahtarı ve içerik tekrarında aynı kaydı döndürür.

update JSON: caseId, operationKey, expectedVersion (support-list çıktısındaki güncel sayı), action, summary (müşteriye açık yapılan işlem/gerekçe), isteğe bağlı internalNote. Eylemler:

| action | Ek alan | Sonuç |
|---|---|---|
| assign | owner | Sorumlu atanır, durum ASSIGNED |
| intervene | — | Müdahale zaman sıralı olaya yazılır, çözüm teyidi yerine geçmez |
| resolve | — | Sorumlu atanmış kayıt AWAITING_CONFIRMATION olur |
| classify | classification | Yalnız CHANGE kaydına CONFIGURATION veya PRODUCT |

Yetkili otel yöneticisi çözüm uygulandıktan sonra ayrı **Çözümü teyit ettim** eylemini kullanır. Teyit gelmeden kayıt teyit bekler; CONFIRMED ancak açık otel teyidiyle oluşur. Her mutasyon aynı DB işleminde sürüm ve olay yazar; aynı anahtar/farklı içerik reddedilir. Eski sürüm sessizce üzerine yazılmaz. Aynı teyit yinelendiğinde ikinci olay oluşmaz. İç not, payload özeti ve aktör kimliği yalnız işletmeci listesinde; otel görünümünde müşteri açıklaması, sorumlu, işlem türü, rol ve zaman yer alır. Misafir verisi, parola ve QR anahtarları destek kaydına yazılmaz.

CONFIGURATION seçiminde gerekçeyi yaz ve ilgili otelin /staff/operations ekranına yönlendir. PRODUCT seçiminde kaynak destek kaydına bağlı bir SupportDevelopment işi atomik oluşturulur; işletmeci support-list çıktısında bu işi görür. Aynı sınıflandırma tekrarı yeni iş açmaz. Farklı sınıflandırma mevcut işi sessizce değiştirmez. Ürün özelliği bu paket kapsamında geliştirilmez.

**R4-FINAL:** yanlış oda bildirimi → atama → müdahale → çözüm uygulandı → ayrı otel teyidi; eşzamanlı sürüm ve yeniden deneme, yanlış otel sınırı, iç not ayrımı ve ürün geliştirme işinin tekilliği bütünleşik kabulde doğrulanır. Gerçek destek kanalı, çalışma saatleri, sorumlu ve öncelik/yanıt taahhüdü işletme ve otel teyidi bekler.
