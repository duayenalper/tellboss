# M01-C — Staging hazırlığı, izolasyon ve geri dönüş

Durum: yerel tatbikat; gerçek staging host tahsisi ve yetkili servis erişimleri ayrı kapıdır. Production'a deployment yapılmaz.

## Ortam matrisi

| Kaynak | Geliştirme | Staging (tahsis edilecek) | Production |
| --- | --- | --- | --- |
| DB | mevcut local PG | ayrı DB + kullanıcı/secret store | ayrı DB + secret store |
| Snapshot | `apps/guest/public/snapshots` | ayrı kalıcı volume/root | ayrı kalıcı root/CDN |
| API | loopback 3000 | ayrı HTTPS upstream | ayrı production upstream |
| Guest / Operator | Vite same-origin proxy | HTTPS web hostları, same-origin /v1 | ayrı HTTPS web hostları |
| Posta | console | console veya yetkili test sender | yetkili live sender |
| Apple | yok | MAC-01 test uygulaması | ayrı imza/Apple onayı |

Gerçek domain/token/hesap yoksa placeholder'lar deploy edilmez. [M01-B bağlantı sözleşmesi](CONNECTION-CONTRACT.md) ve [staging API env](staging-api.env.example) esas alınır. CORS exact HTTPS; Guest API ve snapshot yolları aynı origin üzerinden. Native origin ve oturum MAC-01/M03 ayrı.

**Snapshot gerçeği:** Mevcut API LocalSnapshotStore kullanır; `TELLBOSS_SNAPSHOT_ROOT` ayrı kalıcı dizine işaret edebilir. R2 adapter henüz bağlı değil; gerçek R2/CDN doğrulanmış sayılmaz. Staging başlangıcında yetkili platform, kalıcı ayrı volume ile snapshot'ları `/snapshots/*` üzerinden sunmalı; bu yapı mümkün değilse adapter/hosting kararı alınmadan yayın yok. API ile frontend aynı dosya kaynağını görmelidir. Geliştirme veya production snapshot kopyaları staging'de kullanılmaz.

## Yerel izolasyon tatbikatı (gerçek servis erişimi gerektirmez)

```bash
cd /workspace/tellboss
set -a; source .env; set +a
bash scripts/mobile-staging-rehearsal.sh --local-demo /workspace/tellboss-ops/mobile-m01c
```

Betiğin kapısı: yalnız local compose PG, development başlangıç env ve açık `--local-demo`. İki **yeni** sentetik veritabanı, ayrı snapshot dizinleri ve özel artifact klasörü oluşturur. Mevcut DB/volume silmez ya da kopyalamaz. İlkinde mevcut migration ve demo pilot, sipariş smoke; yalnız yeni DB'nin dump ve snapshot arşivi, boş yeni DB/dizin restore, tekrar migration, checksum/sipariş kayıtları karşılaştırması, ikinci smoke ve ayrı API readiness. Geçici API portu 3301; doluysa durur. Betik sonunda yalnız kendi başlattığı servis kapanır. Artefaktlar/DB'ler inceleme için korunur; erişim bilgisi içeren loglar Git'e alınmaz. Gerçek HTTPS, Safari cookie, Mac/iPhone veya R2 testi değildir.

## Gerçek staging kurulumu için onay kapısı

1. Yetkili proje/hosting hesabı, ayrı staging PostgreSQL ve kalıcı snapshot alanı, Guest/Operator HTTPS alan adları ve reverse proxy erişimi; mevcut kaynakları değiştirme izni. Secret değerlerini sohbet veya Git'e göndermeden host secret store'a yerleştir.
2. Başlangıç commit'i ve build artifact sürümünü kaydet; production'dan tamamen ayrı DB/volume olduğunu doğrula. Önceki staging sürümü ve yedeğini sakla.
3. Yetkili staging DB'de mevcut migration deploy; schema reset yok. API `NODE_ENV=production`, staging HTTPS originleri; snapshot root yalnız staging. Yalnız sentetik pilot.
4. API health/live ve ready; Guest/Operator build aynı-origin `/v1`; snapshot JSON ve checksum. SSE stream, no-cache, cookie HttpOnly/Secure/SameSite=Lax, OTP console/test sender. Actual HTTPS ve Safari doğrulaması ayrı kabul.
5. Guest QR → sepet → sipariş → Operator; otel isteği, geri bildirim, üyelik ve plan smoke. Gerçek tahsilat/müşteri yok. Başarısızsa trafik onayı verme.
6. Staging kabul raporunu kaydet; production dağıtımı ayrı explicit onay.

## Geri dönüş sözleşmesi

- Önce yeni dağıtım durdurulur / önceki bilinen build'e yönlendirilir; health ve sürüm uyumu kontrol edilir.
- Migration sonrası API rollback ancak önceki sürüm schema ile uyumluysa. DB verisini geri yüklemek canlı veriyi ezmez: yedek **boş ayrı** restore DB'ye, snapshot arşivi ayrı root'a; migration/status ve checkout sürümü eşleşir.
- Restore edilmiş API'ye ayrı geçici adres, readiness, snapshot checksum, kayıt sayısı ve sipariş smoke; işletme onayı olmadan trafik yönlendirme veya canlı DB üzerine geri yükleme yok.
- Gerçek hedefte kabul edilmiş RTO/RPO ve yedek erişimi ölçülüp kaydedilir; yerel tatbikat süreleri production garantisi değildir.
