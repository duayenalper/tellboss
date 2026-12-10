# M01-B — Guest/Operator bağlantı sözleşmesi

## API origin yapılandırması

- `CORS_ORIGINS`: virgülle ayrılmış tam browser originleri (scheme + host + gerekiyorsa port). Boşluklar kırpılır, tekrarlar kaldırılır; path/query/hash ve wildcard kabul edilmez.
- Development/test: belirtilmezse localhost ve 127.0.0.1 port 5173/5174/5175. Belirtilirse yalnız tanımlı originler. HTTPS preview originleri gerektiğinde ayrı ayrı yetkili ortam yapılandırmasına eklenir; HTTP yalnız loopback.
- Production (staging dahil): `NODE_ENV=production`; açıkça tanımlanmış HTTPS originleri zorunludur. Sahte hostlar kullanılarak gerçek deployment yapılmaz.
- Origin politikası browser CORS kapsamındadır; sunucu oturumu, venue/organizasyon ve rol yetkileri aynen kalır. `Origin` başlığı gerektirmeyen server-side health checks çalışır. CORS, tek başına CSRF veya kimlik doğrulama değildir.

## Staging yolu (M01-C'de yetkili hostla uygulanacak)

Örnek adresler yalnız yer tutucudur; `.invalid` canlı DNS değildir. API ve snapshot verisi ayrı staging ortamında olmalıdır.

| İstemci | Public URL | Browser API |
| --- | --- | --- |
| Guest | `https://guest.staging.example.invalid` | aynı origin `/v1/*` |
| Operator web | `https://operator.staging.example.invalid` | aynı origin `/v1/*` |
| Marketing | ayrı web host | mevcut davranış |
| API | yetkili staging upstream | private DB |
| Native Operator | M03/MAC-01 | HTTPS API, origin/oturum cihazda doğrulanacak |

**Frontend build:** Guest ve Operator için `VITE_API_BASE` boş/ayarlanmamış tutulur; `VITE_API_PROXY` Vite geliştirme proxy'sidir, üretim build'i için reverse proxy yerine geçmez. Secret'ları VITE değişkenlerine koyma.

Her web hostunda hosting reverse proxy/edge routing sözleşmesi:

1. `/v1/*` → yetkili staging API upstream, path ve method aynen korunur. HTTPS kullanılır; yetkili proxy request/response ve Set-Cookie'yi doğru iletir, personalized API yanıtlarını cache'lemez.
2. Guest `/snapshots/*` → ilgili staging snapshot store/CDN aynı origin yolundan. Manifest ve menuPath geçerli JSON dönmeli; cache yeniden doğrulaması/checksum ve yayın revizyonu korunmalı. API/snapshot hatası SPA HTML fallback'e gitmemeli.
3. Operator SSE `/v1/venues/:id/orders/stream` → streaming yanıt; proxy buffering/cache kapalı, bağlantı zaman aşımı SSE'ye uygun. Mevcut poll fallback sürer.
4. Statik JS/CSS ve SPA route fallback yalnız frontend route'ları için.
5. Host-local oturum cookie HttpOnly + SameSite=Lax + production Secure; Guest ve Operator cookie'leri browser üzerinde kendi originlerinde kalır. Cross-site cookie zorunlu yapılmaz, native scheme henüz izinli ilan edilmez.
6. API health, login/logout, Guest OTP, QR order, request, snapshot ve SSE testleri gerçek HTTPS staging ortamında M01-C/MAC-01 kabulüne tabidir.

API örnek env: [staging-api.env.example](staging-api.env.example). Gerçek host, DB, CDN, mail ve Apple kimliği henüz sağlanmadı. Bu dosyalar doğrudan deployment değildir.

## Local doğrulama

```bash
cd /workspace/tellboss
set -a; source .env; set +a
bash scripts/mobile-local-preflight.sh --local-demo
```

Mevcut Vite same-origin proxy ve cookie davranışı korunur. Linux Chromium yerel doğrulaması gerçek Safari/iPhone/WebView kabulü değildir. Native oturum/APNs daha sonraki mobil paketlerde ayrı değerlendirilir.
