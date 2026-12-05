# Sınırlı kullanım hazırlığı · R3.Y2.A2

Teknik pilot adayı (kod): `da64efb489ff19376b1598e3f13d36f41138c124`. Gerçek yayın ve vardiya henüz başlamadı. Pilot girişinde test edilen son kod SHA'sı ile ortam sürümü doğrulanmalı; değişirse etkilenmiş senaryo yeniden doğrulanmalı.

- Kapsamı [kurulum kartında](kurulum.md) otel yetkilisi onaylar; sadece listelenen oda kartları basılır ve dağıtılır. Vardiya sorumlusu ve devam edecek kişi, resepsiyon/telefon açıklaması ve destek kanalı teyit edilmeden sahaya başlanmaz.
- Başlangıçta /staff giriş, otel/rol ve kuyruk kontrolü; açık iş varsa devir. Test otelinde misafir QR, telefon kayıt, üstlenme, çözüm ve takip; pilotta yalnız yetkili seçili kapsam.
- Altyapı sorununu işletim sorumlusu alır, iş akışı/oda kartını otel vardiya sorumlusu yönetir; gerçek muhataplar otel teyidi bekliyor. Kritik kayıpta QR dağıtımını durdur, otel katında telefon/resepsiyon duyurusu yap. Kart yeniden basımı/iptali yalnız otel yetkisiyle. Resepsiyon güvenli geçici kayıt tutar, bağlantı döndüğünde mevcut iş ile eşleştirir; aynı iş ikinci kez açılmaz.
- [Ölçüm kartı](olcum.md) ile her vardiyada QR talep adedi, aynı işi tekrar giren resepsiyon sayısı ve nedeni, eksik kayıt, açık iş ve saha gözlemi kaydedilir. Hata türü teknik / yapılandırma / benimseme olarak ayrılır; görev ve sorumlu, yeniden gözlem koşulu yazılır.
- [Kurtarma](../RECOVERY.md) ve [dağıtım](../DEPLOYMENT.md) kanıtı PİLOT-GİRİŞ kapanışına aittir. Fiziksel kart/telefon, gerçek otel kapsam onayı, vardiya ve gerçek uyarı alıcısı bekleniyor.

G1 teknik hazırlık hazır, giriş kapısı kanıtı bekliyor. G2 ve G3 gerçek saha icrası bekliyor; tamamlanmış sayılmaz.

## Sentetik cihaz provası (gerçek pilot değildir)

Gerçek otel/HTTPS adresi henüz teyit edilmediyse cihaz provası için repo kökünde kilitli bağımlılıklar kurulduktan sonra:

```sh
scripts/device-rehearsal.sh start https://SANA-ATANAN-HTTPS-ADRESI/
scripts/device-rehearsal.sh status
```

Komut yalnız `tellboss-staging-device` Compose projesi ve `tellboss_device` test DB'sini kullanır. Web 3000, API yalnız localhost 3001, PostgreSQL yalnız localhost 55439 portundadır. HTTPS adresi telefondan erişilebilir bir kök adres olmalıdır; Cloud kişisel önizlemesi oturum gerektirebilir ve gerçek pilot alan adı değildir. İlk çalıştırma özel ortam dosyasını repo dışında oluşturur; parola ve QR şifreleme anahtarı sonraki çalıştırmalarda korunur. Mevcut provanın özel dosyası farklı bir konumdaysa `TELLBOSS_DEVICE_STATE_DIR=/tmp/tellboss-device` gibi açık mutlak yol ver; eski test volume'una yeni anahtar üretme. İşleyen önizleme varken start komutunu yeniden çalıştırma. Ctrl-C yalnız uygulamaları durdurur; ardından gerekirse `scripts/device-rehearsal.sh stop-db` (aynı state dizini) ile DB'yi veri silmeden durdur.

Özel state dizinindeki `staging.env` dosyasından yalnız sentetik yönetici parolasını yetkili kullanıcı alır. /staff/login → Sentetik Otel A → /staff/operations → oda 304 → Oda QR kartı. Aktif kart yoksa oluştur, varsa **Yeniden yazdır**. Adres değişirse uygulamayı durdur, yalnız `GUEST_WEB_ORIGIN` değerini özel dosyada değiştir, yeni HTTPS kökü ile başlat; aynı aktif kartı yeniden yazdır. **QR’ı yenile** eski kartı iptal eder, adres değişikliği için gerekli değildir. Fiziksel tarama, otel ve oda teyidi aşağıdaki saha kanıtına işlenir.

## Saha kanıtı teslimi

| Kanıt | Uygulama ve kayıt yeri | Kabul |
|---|---|---|
| Kapsam onayı ve gerçek hesap | [Kurulum kartı](kurulum.md) saha kopyası; tarih/saat, yetkili rolü, seçili oda/kat/vardiya ve hesap kapsamı; özel kanıt referansı | Yetkili onayı ve doğru otel/rol/departman kuyruğu |
| Fiziksel QR | Kurulum kartında her basılı kartın telefon/tarayıcı, gözlenen otel ve oda, sonuç ve tarih/saat satırı | Doğru otel ve oda, hatalı kart dağıtılmaz |
| İşletim uyarısı | Yetkili işletim sorumlusu kontrollü test uyarısını belirlenen gerçek teslim kanalına iletir; alıcı rolü, ortam/sürüm, uyarı türü, gönderim ve alındı tarihi/saatini ve teyit/özel kanıt referansını [R3-FINAL](../results/R3-FINAL.md) PİLOT-GİRİŞ kaydına yaz | Gerçek alıcı ulaştığını teyit eder; staging çıktısı tek başına yeterli değil |
| Vardiya gözlemi | [Ölçüm kartı](olcum.md) saha satırına gerçek kullanım, aksaklık, QR ve tekrar giriş sayısı; vardiya sonunda sorumlu rolü, tarih/saat, değerlendirme ve gerekirse yeniden gözlem koşulu | Yetkili değerlendirmesi, sorunların sınıflandırılması ve açık işlerin kaydı |

Gerçek kanıtlar yetkili işletim alanında saklanır; repodaki R3-FINAL'a yalnız anonim kapsam, sonuç, tarih ve özel kanıt referansı aktarılır. Ham QR/takip bağlantısı, kişisel iletişim bilgisi, kimlik veya misafir kaydı eklenmez. Eksik kanıtı beklemede bırak. Giriş kanıtları tamamlanmadan gerçek vardiya başlatılmaz. Vardiya sonunda R3.Y3.A2 kapsamında yöneticinin devam/uzat/sonlandır kararını ve ikinci otele taşınabilir kurulum tarifini gerekçesiyle kaydet.

## R5 müşteri demosu · sentetik, normal ekranlar

Mevcut cihaz provasını yukarıdaki start komutuyla aç; çalışıyorsa yeniden başlatma. Bu prova gerçek pilot değildir. İşletmeci ayrı terminalde **yalnız** cihaz provasının özel state dosyasını kullanır; günlük veya pilot DB kullanılmaz:

```sh
# Aynı TELLBOSS_DEVICE_STATE_DIR değerini kullan (varsayılan $HOME/.local/state/tellboss-device).
set -a
source "${TELLBOSS_DEVICE_STATE_DIR:-$HOME/.local/state/tellboss-device}/staging.env"
set +a
[[ "$POSTGRES_DB" == tellboss_device && "$POSTGRES_USER" == device ]] || exit 2
export DATABASE_URL="postgresql://device:$POSTGRES_PASSWORD@127.0.0.1:55439/tellboss_device"
umask 077
mkdir -p /tmp/tellboss-demo-private
pnpm hotel:setup -- r5-demo-otel "Sentetik Demo Oteli" r5-demo-admin@example.invalid local-admin@example.invalid /tmp/tellboss-demo-private/admin-invite.json
```

1. **İşletmeci:** özel davet dosyasından mevcut web kökündeki /staff/invite bağlantısını yetkili kişiye verir; ham anahtar repoya/loga yazılmaz. Aynı kurulum kimliği devam eder; kayıp veya süresi dolmuş kabul edilmemiş davet için [kurulum yordamını](../HOTEL-SETUP.md) kullan.
2. **Yönetici:** daveti kabul eder, /staff/login → /staff/settings; oda 304 ekle, ekip davetlerinde Kat hizmetleri için departman personeli ve ayrı resepsiyon hesabı oluştur. Havlu kategorisini doğru ekibe bağla; görevli davetleri ayrı tarayıcı oturumlarında kabul edilir. Kurulum özetinden alıcı ve yedeği kontrol et. Oda QR kartı önizlemesinden etkin hedefi seç, aktif kart yoksa oluştur; varsa yeniden yazdır. Gerekirse vardiya ve isteğe bağlı kuralları ayarla, /staff/settings/pilot üzerinden örnek kapsamı kaydet ve onayla.
3. **Misafir:** kart üzerindeki gerçek QR bağlantısını ayrı oturumda aç, havlu isteğini gönder ve takip bağlantısını sakla. **Resepsiyon:** kendi hesabıyla /staff/requests/new üzerinden ayrı telefon kaydı açabilir. **Departman personeli:** /staff/requests içinde işi üstlenir, detayda çözüm mesajını yazar ve çözer. **Misafir:** aynı /guest/track bağlantısında sonucu görür; **yönetici:** /staff/manager ve destek ekranında sonucu izler.
4. Tekrar gösterimde aynı otel/oda/QR ve mevcut hesapları kullan; davet kabul edilmişse yeniden davet üretme, normal giriş yap. Yeni talep açık bir yeni eylemle oluşturulur; önceki geçmiş silinmez. Sıfırdan bağımsız gösterim gerekiyorsa farklı sentetik kurulum kimliği ve farklı yönetici e-postası seç; mevcut otelleri sıfırlama.

Kapsam onayı yalnız uygulama içindeki sürümü onaylar. Gerçek R3 cihaz/kart, gerçek uyarı alıcısı, vardiya ve müdür kararı; R4 işletme onayı, yayın ve gerçek ödeme bu demo ile tamamlanmış sayılmaz.
