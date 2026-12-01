# Sınırlı kullanım hazırlığı · R3.Y2.A2

Teknik pilot adayı (kod): `da64efb489ff19376b1598e3f13d36f41138c124`. Gerçek yayın ve vardiya henüz başlamadı. Pilot girişinde test edilen son kod SHA'sı ile ortam sürümü doğrulanmalı; değişirse etkilenmiş senaryo yeniden doğrulanmalı.

- Kapsamı [kurulum kartında](kurulum.md) otel yetkilisi onaylar; sadece listelenen oda kartları basılır ve dağıtılır. Vardiya sorumlusu ve devam edecek kişi, resepsiyon/telefon açıklaması ve destek kanalı teyit edilmeden sahaya başlanmaz.
- Başlangıçta /staff giriş, otel/rol ve kuyruk kontrolü; açık iş varsa devir. Test otelinde misafir QR, telefon kayıt, üstlenme, çözüm ve takip; pilotta yalnız yetkili seçili kapsam.
- Altyapı sorununu işletim sorumlusu alır, iş akışı/oda kartını otel vardiya sorumlusu yönetir; gerçek muhataplar otel teyidi bekliyor. Kritik kayıpta QR dağıtımını durdur, otel katında telefon/resepsiyon duyurusu yap. Kart yeniden basımı/iptali yalnız otel yetkisiyle. Resepsiyon güvenli geçici kayıt tutar, bağlantı döndüğünde mevcut iş ile eşleştirir; aynı iş ikinci kez açılmaz.
- [Ölçüm kartı](olcum.md) ile her vardiyada QR talep adedi, aynı işi tekrar giren resepsiyon sayısı ve nedeni, eksik kayıt, açık iş ve saha gözlemi kaydedilir. Hata türü teknik / yapılandırma / benimseme olarak ayrılır; görev ve sorumlu, yeniden gözlem koşulu yazılır.
- [Kurtarma](../RECOVERY.md) ve [dağıtım](../DEPLOYMENT.md) kanıtı PİLOT-GİRİŞ kapanışına aittir. Fiziksel kart/telefon, gerçek otel kapsam onayı, vardiya ve gerçek uyarı alıcısı bekleniyor.

G1 teknik hazırlık hazır, giriş kapısı kanıtı bekliyor. G2 ve G3 gerçek saha icrası bekliyor; tamamlanmış sayılmaz.

## Saha kanıtı teslimi

| Kanıt | Uygulama ve kayıt yeri | Kabul |
|---|---|---|
| Kapsam onayı ve gerçek hesap | [Kurulum kartı](kurulum.md) saha kopyası; tarih/saat, yetkili rolü, seçili oda/kat/vardiya ve hesap kapsamı; özel kanıt referansı | Yetkili onayı ve doğru otel/rol/departman kuyruğu |
| Fiziksel QR | Kurulum kartında her basılı kartın telefon/tarayıcı, gözlenen otel ve oda, sonuç ve tarih/saat satırı | Doğru otel ve oda, hatalı kart dağıtılmaz |
| İşletim uyarısı | Yetkili işletim sorumlusu kontrollü test uyarısını belirlenen gerçek teslim kanalına iletir; alıcı rolü, ortam/sürüm, uyarı türü, gönderim ve alındı tarihi/saatini ve teyit/özel kanıt referansını [R3-FINAL](../results/R3-FINAL.md) PİLOT-GİRİŞ kaydına yaz | Gerçek alıcı ulaştığını teyit eder; staging çıktısı tek başına yeterli değil |
| Vardiya gözlemi | [Ölçüm kartı](olcum.md) saha satırına gerçek kullanım, aksaklık, QR ve tekrar giriş sayısı; vardiya sonunda sorumlu rolü, tarih/saat, değerlendirme ve gerekirse yeniden gözlem koşulu | Yetkili değerlendirmesi, sorunların sınıflandırılması ve açık işlerin kaydı |

Gerçek kanıtlar yetkili işletim alanında saklanır; repodaki R3-FINAL'a yalnız anonim kapsam, sonuç, tarih ve özel kanıt referansı aktarılır. Ham QR/takip bağlantısı, kişisel iletişim bilgisi, kimlik veya misafir kaydı eklenmez. Eksik kanıtı beklemede bırak. Giriş kanıtları tamamlanmadan gerçek vardiya başlatılmaz. Vardiya sonunda R3.Y3.A2 kapsamında yöneticinin devam/uzat/sonlandır kararını ve ikinci otele taşınabilir kurulum tarifini gerekçesiyle kaydet.
