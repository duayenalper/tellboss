# Staging ve pilot işletim sözleşmesi · R3.Y1.A1

Bu kurulum bir sağlayıcı seçmez veya dışa yayın yapmaz. Docker Compose, PostgreSQL 17 ve aynı commit'ten üretilmiş web, API, otomatik kapanış/bildirim işleyicilerini kullanır. API iç ağda, web host üzerinde yalnız loopback portunda dinler. HTTPS ters proxy, DNS, gerçek işletim alıcısı ve ilk otel/hesap kurulumu pilot girişinin ayrı maddeleridir; sentetik seed bu ortamlarda çalıştırılmaz.

## Ortamlar ve sürüm

| Ortam | Compose projesi | Örnek dosya | Web host portu | DB / volume |
|---|---|---|---|---|
| staging | tellboss-staging | [örnek](../deploy/staging/.env.example) | 3100 | tellboss_staging / tellboss-staging_postgres-data |
| pilot | tellboss-pilot | [örnek](../deploy/pilot/.env.example) | 3200 | tellboss_pilot / tellboss-pilot_postgres-data |

Her ortam ayrı erişim bilgileri ve ayrı rastgele QR şifreleme anahtarı kullanır. Aynı anahtarı yeniden dağıtımlarda koru; değişmesi mevcut kartların yeniden basılmasını etkiler. Gizli dosyaları commit etme, loglama veya diğer ortama kopyalama. Gerçek şifreyi parola yöneticisinden al veya `openssl rand -hex 32` ile oluştur; örnekteki DB parolasını URL'de de aynı değerle değiştir. Dosya erişimi 0600 olmalıdır. QR kökü, tarayıcının erişeceği HTTPS adresi; API URL'si Compose iç ağında http://api:3001. Web'e DB bağlantısı verilmez. Oturum süresi teknik varsayılan 8 saat, HttpOnly/Secure/SameSite=Lax çerez ve DB oturumuyla; takip TTL 168 saat, işleyici turu 30 saniye. Bunlar hizmet hedefi değildir.

Temiz, istenen commit checkout'unda, repo kökünden:

```sh
git status --short
git rev-parse HEAD
umask 077
cp deploy/staging/.env.example deploy/staging/.env
# Dosyayı güvenli editörle doldur; RELEASE_SHA tam git rev-parse HEAD sonucu.
# Pilot için ayrı deploy/pilot/.env ve ayrı proje kullan.
dc() {
  docker compose -f compose.deploy.yaml --env-file deploy/staging/.env -p tellboss-staging "$@"
}
dc config --quiet
dc build api
dc up -d --wait postgres
dc stop web api ops
dc run --rm --no-deps migrate
dc up -d --wait --no-build
dc ps
curl -fsS http://127.0.0.1:3100/version
dc exec api node -e "fetch('http://localhost:3001/ready').then(async r=>{console.log(await r.json());process.exit(r.ok?0:1)})"
dc exec ops pnpm ops:check
```

Kurumsal TLS proxy nedeniyle güvenilir CA gerekli ise normal `dc build api` yerine `docker build --secret id=build_ca,src=/yol/guvenilir-ca.pem --build-arg RELEASE_SHA=... -t tellboss:... .` kullan; iki SHA da aynı tam commit olmalı. CA yalnız build sırasındaki secret mount ile okunur, TLS doğrulaması kapatılmaz.

İlk kurulumda stop komutu çalışan uygulama yoksa etkilemez. Migration başarısızsa sonraki up komutunu çalıştırma; önce migration çıkış durumunu, DB sağlığını ve sürüm kaydını kontrol et. Compose da migration başarı ile tamamlanmadan API'yi, API hazır olmadan web'i başlatmaz. Migration'ı tekrar uygulamak güvenlidir; tamamlanan migration yeniden uygulanmaz. Web /version, API /ready ve web başlangıç ekranı ortam ve build SHA'sını gösterir. /health yalnız HTTP canlılığını, /ready DB erişimi ve son şema tablosunu kontrol eder. API ve işleyiciler aynı imajda; API çalışırken iki işleyici bağımsız periyodik tur yürütür.

## Sürüm geri dönüşü

Önce önceki sürümün imajını ve migration geçmişini sakla. Geri dönmeden önce eski API/web'in yeni DB şemasıyla yazma/okuma uyumunu kontrol et. Yalnız geriye uyumlu şemada, önceki temiz checkout ve o sürümle uyumlu Compose dosyası kullanarak RELEASE_SHA'yı önceki imaja ayarla; uygulamaları durdur, `dc up -d --no-build --no-deps api`, hazır olunca `dc up -d --no-build --no-deps web ops`. Bu yol DB'yi geri sarmaz; migration servisini tekrar çalıştırmaz. Önceki sürümde bu dağıtım sözleşmesi yoksa ona otomatik dönüş varsayma. Uyumsuz veya yarım migration'da uygulamaları kapalı tut, işletmeciye yükselt; silme/reset veya migration geri sarma yapma. Tam yedek/kurtarma R3.Y1.A2 kapsamındadır. Normal durdurma `dc stop`; volume'u silmez.

## İşletim uyarıları

`ops` servisi 30 saniyede bir `pnpm ops:check` yürütür. API erişimi/hazır olma veya sürüm uyuşmazlığı; iki işleyicinin son başarılı turunun eksik/eski olması; bekleyen teslim + henüz işlenmemiş olay sayısı veya bekleyen teslim yaşı; FAILED teslim sayısı ve denetim DB hatası ayrı sinyallerdir. Başarılı tur işleyici heartbeat'ini DB'de yeniler. Eşikler ortam dosyasındaki OPS_* değerleridir (teknik varsayılanlar 120 saniye, 100 kayıt, 300 saniye). Eşiklerden birini aşan veya kalıcı hatası olan ortamda komut 1 döner. Her uyarı JSON olarak ortam, sürüm, sorun türü, alıcı/sorumlu, ilk müdahale ve yalnız toplu sayıyı taşır; talep, personel ve erişim anahtarı taşımaz. Bunlar otelin hizmet süresi bildirimleri değildir.

`OPS_ALERT_OWNER` gerçek altyapı sorumlusu ile değiştirilmelidir. `OPS_ALERT_TARGET=stdout` ile `dc logs ops`, `file` ile `dc exec ops cat /alerts/ops.jsonl` yerel teslimi gösterir. Bu kanallar harici kişiye teslim veya okundu kanıtı değildir; pilot işletmecisinin izleyeceği güvenli log/uyarı sağlayıcısı ve alıcı gerçek ortamda bağlanmalıdır. Uyarı tekrar eden denetimlerde yeniden üretilir; harici deduplikasyon ve çağrı zinciri sağlayıcı kararına bağlıdır. Örnek staging denetimi için API'yi durdurup `dc exec ops pnpm ops:check` çıktısında API_NOT_READY ve heartbeat süresi aşılınca WORKER_STALE gözlenebilir; ardından API'yi yeniden başlatıp hazır olmayı kontrol et. Pilot verisinde test hatası üretme.

Gerçek pilot yayını, TLS/proxy, ilk otel yetkilisi, gerçek uyarı alıcısı ve dış teslim R3 pilot girişinde ayrıca gözlenmelidir.
