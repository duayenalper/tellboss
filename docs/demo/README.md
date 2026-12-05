# Tellboss 2.0 · Sentetik müşteri demosu

**05.12.2026 · Mobil arayüz güncellemesi.** Görseller bağımsız sentetik PostgreSQL veritabanında gerçek Next.js/NestJS ekranlarından yeniden alındı. Masaüstü 1440×1000, mobil 390×844 CSS piksel, 2× çözünürlük. QR ve takip bağlantıları yalnız yerel sentetik provaya aittir. R5 kabul referansı: `3d62b08`. Gerçek müşteri/ödeme yoktur.

## Ekranlar

### 01 — Tellboss tanıtımı

QR, telefon ve vardiya işleyişinin tanıtımı.

![Tellboss tanıtımı](screenshots/01-tanitim.png)

### 02 — Otel yöneticisi girişi

Boş giriş formu; kimlik bilgileri gösterilmez.

![Otel yöneticisi girişi](screenshots/02-yonetici-giris.png)

### 03 — Otel yönetim paneli

Seçili otel, rol ve ayarlar girişi.

![Otel yönetim paneli](screenshots/03-yonetim-paneli.png)

### 04 — Otel Ayarları ve kurulum özeti

Kaydedilmiş odalar, kategoriler ve uygun ekip alıcıları.

![Otel Ayarları ve kurulum özeti](screenshots/04-otel-ayarlari.png)

### 05 — Departman yönetimi

Departman listesi ve ekleme formu.

![Departman yönetimi](screenshots/05-departman.png)

### 06 — Personel yönetimi

Sentetik ekip üyelikleri ve rol kapsamı; yalnız sentetik example.invalid adresleri.

![Personel yönetimi](screenshots/06-personel.png)

### 07 — Kategori ve yönlendirme

Havlu isteğinin birincil ekibi ve resepsiyon yedeği.

![Kategori ve yönlendirme](screenshots/07-kategori-yonlendirme.png)

### 08 — Oda yönetimi

304/305 kayıtları ve yeni oda formu.

![Oda yönetimi](screenshots/08-oda.png)

### 09 — Oda QR kartı

Basılabilir kart ve yönlendirme önizlemesi; aktif QR anahtarı içeren görsel maskeli.

![Oda QR kartı](screenshots/09-qr.png)

### 10 — Misafir talep ekranı

Mobil oda bağlamı, kategori ve sentetik açıklama.

![Misafir talep ekranı](screenshots/10-misafir-talep.png)

### 11 — Talep oluşturma

Sunucuda kaydedilen talebin onayı ve takip eylemi.

![Talep oluşturma](screenshots/11-talep-olusturma.png)

### 12 — Personel görev kuyruğu

Departman personelinin sahipsiz havlu işi.

![Personel görev kuyruğu](screenshots/12-gorev-kuyrugu.png)

### 13 — Görevi üstlenme

Benim işlerim; sorumlu ve işlemde durumu.

![Görevi üstlenme](screenshots/13-gorevi-ustlenme.png)

### 14 — Görevi çözme

Gerçek talep detayında çözüm kaydı.

![Görevi çözme](screenshots/14-gorevi-cozme.png)

### 15 — Misafirin talep takibi

Aynı talepte çözüldü durumu ve teslim mesajı.

![Misafirin talep takibi](screenshots/15-misafir-takip.png)

### 16 — Yönetici operasyon raporu

Anlık iş sayısı ve departman dağılımı.

![Yönetici operasyon raporu](screenshots/16-operasyon-raporu.png)

### 17 — Vardiya ve süre ayarları

Gece vardiyası, saat dilimi, örnek hedef politikası.

![Vardiya ve süre ayarları](screenshots/17-vardiya-sure.png)

### 18 — Abonelik ve destek

Sentetik teklif, hizmet dönemi, ödeme geçmişi ve destek bağlantısı; işletim denetim bölümü maskeli.

![Abonelik ve destek](screenshots/18-abonelik-destek.png)

## Yayım ve alan adı durumu

- Hedef: https://demo.duayenalper.com/ — halen mevcut GitHub Pages proje galerisi; Tellboss yayımı doğrulanmış değildir.
- `v2` sürümü GitHub'a gönderildi. Eski bağlantının sahibi `duayenalper/studio-project-gallery`: CNAME dosyası hedefi doğruluyor, Pages yönetim API'si HTTP 403. DNS/kalıcı sunucu erişimi yok. Yeni hedef hazır olmadan mevcut DNS'i boşta bırakmamak için diğer sitelere ve eski bağlantıya dokunulmadı.
- Yerel staging sağlık ve misafir → havlu talebi → personel üstlenme/çözüm → misafir takip akışı geçti. R3/R4 dış kanıtları değişmedi.

### Kalıcı barındırma için hazır yapılandırma

Ayrılmış, operatörün yetkili olduğu Docker sunucusunda [mevcut dağıtım yordamını](../DEPLOYMENT.md) kullan; örnek [demo ortamı](../../deploy/demo/.env.example) ve [HTTPS sanal sunucu](../../deploy/demo/Caddyfile.example). Ayrı proje adı `tellboss-demo`, ayrı veritabanı/volume, ayrı benzersiz sırlar. Demo için yalnız sentetik hesaplar; gerçek pilot ve günlük veritabanı asla bağlanmaz. Ödeme ve destek koşulları sentetik gösterimdir.

```sh
umask 077
cp deploy/demo/.env.example deploy/demo/.env
# Özel dosyayı doldur; tam Git SHA ve yeni benzersiz sırları kullan.
dc() { docker compose -f compose.deploy.yaml --env-file deploy/demo/.env -p tellboss-demo "$@"; }
dc config --quiet
dc build api
dc up -d --wait postgres
dc run --rm --no-deps migrate
dc up -d --wait --no-build
curl -fsS http://127.0.0.1:3300/version
dc exec api node -e "fetch('http://localhost:3001/ready').then(r=>process.exit(r.ok?0:1))"
```

İlk yönetici ve sentetik otel kurulumunu [müşteri demo yordamına](../pilot/sinirli-kullanim.md#r5-müşteri-demosu--sentetik-normal-ekranlar) göre yalnız demo DB'de yap. Host hazır olduktan sonra yalnız `demo` DNS kaydını yeni sunucuya taşı; eski Pages özel alan adı bağlantısını kaldır, diğer alt alan adlarını değiştirme. HTTPS sertifikası, /version ve gerçek QR → talep → takip doğrulaması tamamlanmadan kalıcı yayın ilan edilmez.
