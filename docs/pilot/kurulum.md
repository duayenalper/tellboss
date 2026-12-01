# Pilot kurulum kartı · R3.Y2.A1

Durum: teknik hazırlık; gerçek otel teyidi bekliyor.

| Alan | Gerçek saha kaydı |
|---|---|
| Otel ve yetkili | Otel teyidi bekliyor |
| Kat, seçilen oda kodları | Otel teyidi bekliyor |
| Vardiya başlangıç/bitiş ve zaman dilimi | Otel teyidi bekliyor |
| Vardiya sorumlusu ve devralan | Otel teyidi bekliyor |
| Destek kanalı / altyapı sorumlusu | Otel teyidi bekliyor |
| Telefonla yedek resepsiyon yolu | Otel teyidi bekliyor |
| Fiziksel telefon/tarayıcı | Otel teyidi bekliyor |

Yönetici /staff/operations/import ekranından UTF-8 CSV yükler veya satırları yapıştırır. Başlıksız biçim, her satırda iki sütun; örnek sentetik:

```csv
room,304
room,305
department,Kat hizmetleri
department,Teknik servis
```

En çok 500 satır/60.000 karakter, virgüllü etiket bu biçimde kabul edilmez. Önizleme yeni/mevcut/hatalı satırları verir; hatalı satırda tüm yazma durur. Aynı metnin özeti ile onay, sunucuda güncel otel üyeliği ve tekillik tekrar doğrulanır. Mevcut pasif kayıt otomatik etkinleşmez, mevcut resepsiyon yedeği değişmez. Aktif resepsiyon ve kategori yönlendirmesi operasyon ekranından ayrıca teyit edilir.

## Saha öncesi kanıt kaydı

- Otel yetkilisi kapsam tablosunu (kat, oda listesi, vardiya başlangıç/bitiş, rol/departman, sorumlu ve telefon yedeği) birlikte kontrol eder. Onayı tarih/saat, yetkili rolü, onaylanan kapsam ve özel kanıt referansı ile bu kartın saha kopyasına kaydet; kapsam değişirse yeniden onay al.
- Gerçek vardiya hesabıyla /staff girişinde seçili otel, rol ve departmanı, /staff/requests ekranında test odasındaki doğru hedef kuyruğu teyit et. Sentetik zincir kanıtı [R3-FINAL](../results/R3-FINAL.md) içindedir; gerçek hesap teyidi bunun yerine geçmez.

## Oda kartı eşleştirme

Otel yetkilisi aşağıdaki listeyi yalnız seçilen odalar için doldurur; gerçek anahtar veya tam bağlantı belgeye yazılmaz. /staff/operations oda satırında QR kartını oluştur/önizle ve bas; yeniden baskı mevcut anahtarı korur. Basılı kart etiketini oda koduyla karşılaştır, desteklenen telefonda okut ve otel/oda bağlamını gözle. Hatalı kartı asma.

| Oda kodu | Kat | Planlanan kart | Fiziksel telefon/tarayıcı | Gözlenen otel ve oda / sonuç | Tarih-saat / görevli rolü / özel kanıt ref. |
|---|---|---|---|---|---|
| Otel teyidi bekliyor | — | — | — | — | — |

Başarılı okutma, gerçek basılı kartın desteklenen telefonda doğru otel ve odayı açmasıdır; her seçili kartı ayrı kaydet. Hatalı sonucu düzeltip aynı kartı tekrar doğrula. Ham bağlantı veya anahtar kaydetme.

## Tek vardiyalık yönerge

1. Personel girişini yap, otel ve rolü kontrol et; /staff/requests aç.
2. Bekleyen işte oda/kategori/sorumluyu oku; yetkiliysen üstlen; gerekirse bekleme gerekçesini yaz.
3. Yanlış kuyruk veya vardiya sonunda yetkili vardiya sorumlusu işi yönlendirir/devreder; yeni sahip kuyruğunda görür.
4. Çözümde misafir mesajı ve iç notu ayır; çözüldü olarak işaretle.
5. Erişim kesilirse misafir telefonla/yüz yüze resepsiyona başvurur. Resepsiyon mevcut talep olup olmadığını kontrol eder; kayıt mümkünse telefon kanalıyla açar, değilse güvenli geçici kayıt tutar ve bağlantı dönünce aynı işi çoğaltmadan uzlaştırır.
