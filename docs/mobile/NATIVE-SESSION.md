# M03-B — Native Operator bağlantı/oturum kararı

## Bu teslimin gerçek kapsamı

- Mevcut Operator web `fetch` + HttpOnly staff cookie + SSE/poll aynen kalır.
- iOS `capacitor://localhost` yerel web bundle'ı, HTTPS API'den farklı origin'dir.
  WebView'de third-party cookie davranışı mevcut SameSite=Lax oturumla
  çalışıyor varsayılamaz. Web CORS HTTPS browser allowlist'i aynen kalır.
- Native `ios:sync` ağsız Debug shell'dir; `ios:sync:staging` açık
  `TELLBOSS_IOS_API_ORIGIN` ile yalnız tam HTTPS origin kabul eder. Boş,
  HTTP, path/query/hash veya URL kimlik bilgisi reddedilir. Bu adres
  public build config'tir, secret değildir. `dist-ios/` webden ayrı,
  `server.url` kullanılmaz. Native shell login/form açmaz.
- CapacitorHttp ve CapacitorCookies dev iskeletinde kapalıdır; global
  fetch patch, JS cookie transferi, CORS gevşetme veya ATS istisnası yok.
  İncelenen native HTTP bridge genel response header'larını JS'ye ilettiği
  için staff oturum header'larını bu şekilde taşımayı seçmiyoruz.
- Release mode ve Xcode Release compile şu an bilinçli olarak kapalı;
  Apple kimliği ve staging bağlantısı tahsis edilmiş kabul edilmez.

## Seçilen devam yaklaşımı (Mac'te derlenip doğrulanacak)

Mevcut auth API'sini koru; iOS için dar kapsamlı native HTTPS transport:
platform URLSession ve platforma özgü oturum depolama. Uygulamanın
derlemesinde açıkça belirlenmiş tek staging origin'e, mevcut Operator API
işlemlerine gerekli metot/path'lerle sınırlı olmalı; istemciden keyfi host
veya redirect kabul etmemeli. Yanıtı JS'e yalnız gerekli status/JSON ile
aktar; oturum cookie/token değerlerini JS, web storage ve loglara verme.
Oturum bilgisi URL parametresi veya gömülü secret olmaz. Sunucudaki mevcut
session expiry/revocation, venue ve role guard'ları tüm işlemlerde kalır.
Kalıcı güvenli depolama ve uygulama yaşam döngüsü kararı gerçek cihazda
doğrulanır; çıkış hatası başarı diye gösterilmez. Native polling ilk
doğrulamada mevcut 12s yaklaşımını kullanabilir; WebView EventSource
çalışıyor kabul edilmez. Push/foreground stabilizasyonu M05/M06'ya ait.

Bu sözleşme native transport implementasyonu veya iPhone bağlantı kabulü
değildir. MAC-01 ilk adımı Xcode Debug shell derleme, ikinci adımı gerçek
SDK ile native session transport ve izole HTTPS staging prova. Web
auth/CORS/cookie ayarları veya production deploy'u değiştirmek gerekmez.
Native bağlantı sağlanmadıkça kullanıcıya App Store'a hazır denmez.
