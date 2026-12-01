# Veri kurtarma ve gizlilik · R3.Y1.A2

| Ayar | Staging prova (teknik örnek) | Pilot |
|---|---|---|
| Yedek sıklığı | 24 saat | Otel teyidi bekliyor |
| Saklama | 7 gün | Otel teyidi bekliyor |
| RPO / RTO | 24 saat / 60 dk (ölçüm hedefi, taahhüt değil) | Otel teyidi bekliyor |
| Sorumlu / alternatif | Yerel prova operatörü | Otel ve işletmeci teyidi bekliyor |

[Staging örneği](../deploy/staging/recovery-policy.example.json) ve [pilot örneği](../deploy/pilot/recovery-policy.example.json) ayrı tutulur. Yedek işi bu yapılandırmaya göre işletmecinin zamanlayıcısında çalışır; silme dahil saklama politikası yetkili onayından sonra uygulanır. Yedekleri şifreli, erişimi sınırlı ayrı depoda sakla; anahtar ve parolaları ayrı gizli depoda tut. Git'e dump, manifest, silme listesi ya da gerçek kişisel veri girmez.

## Prova komutları

Repo kökünden, staging hizmeti hazırken:

```sh
scripts/recovery.sh backup deploy/staging/.env tellboss-staging /srv/tellboss-private/backups
scripts/recovery.sh restore /srv/tellboss-private/backups/SECILEN.dump tellboss-recovery-prova
docker exec tellboss-recovery-prova psql -U recovery -d recovery -c 'SELECT count(*) FROM "Request"'
```

Manifest başlangıç/bitiş UTC zamanını, SHA256 bütünlüğünü ve kaynak projeyi tutar. Hedef yalnız yeni, host portu olmayan, ağ bağlantısı kapalı bir container ve ayrı volume olabilir. Günlük geliştirme ve pilot verisi hedef olmaz. Başlangıçtan uygulama erişiminin geri gelmesine kadar RTO ölç, son yedek başlangıcı ile kesinti arasını olası RPO olarak kaydet. Kaynak/geri yüklenen Request, RequestEvent ve sahibi kimliklerini, zamanlarını, sayıları karşılaştır. Eksik yazılar için olay kimliği, açılış zamanı/kanal/oda ve resepsiyon kayıtlarını yetkili kişiyle karşılaştır; kesin olmayan farkı kayıp riski olarak bildir, misafir notlarını rapora taşıma. 

Restore karantinada tüm eski oturumları, davetleri, takip ve QR erişimini kapatır; bekleyen ve henüz işlenmemiş olay teslimlerini iptal işaretler, geçmiş teslimleri korur; eski SLA dönemleri otomatik yeniden üretilmez. Yeni olaylar ve yeni çalışma dönemi işlenebilir. Yetkili operatör dış silme defterini uzlaştırır, kayıtları kontrol eder, yeni erişim ve QR düzenler; yalnız ondan sonra ayrı test ağına uygulama bağlanabilir. Docker none ağına sonradan ağ eklenemez. Sentetik provada, uzlaştırma sonrası aynı veri volume’u korunarak yalnız kurtarma container’ını durdurup kaldır; yeni container ile loopback portu aç (aşağıdaki örnek). Gerçek pilot geri dönüşü ayrı yetkiye tabidir.

```sh
# Yalnız uzlaştırılmış sentetik kurtarma hedefi; gerçek pilot için kullanma.
docker stop tellboss-recovery-prova
docker rm tellboss-recovery-prova
docker run -d --name tellboss-recovery-prova-test -p 127.0.0.1:55440:5432 \
  -v tellboss-recovery-prova-data:/var/lib/postgresql/data postgres:17
# Operatör önceden recovery DB parolasını güvenli şekilde değiştirir;
# API DATABASE_URL bu test portuna bağlanır.
```

Kurtarma çitini tanımayan eski kodla geri yüklenen veri tabanını başlatma; eski bildirim dönemleri tekrar üretilebilir. Sürüm geri dönüşünü normal, geri yüklenmemiş staging DB üzerinde prova et.

## Otel veri işlemi

Yönetici /staff/privacy üzerinden seçili otelin oda, bölüm, talep ve olay verisini JSON indirir; anahtar, oturum, parola özeti veya başka otel kaydı çıkmaz. Aynı sayfada talep kimliği ile silme isteği açılır; yinelenen istek tek kayıt. Silme isteği doğrudan canlı kayıt silmez. İşletmeci kimliğini, kapsamı, yasal saklama gereğini ve onayı doğrular; harici şifreli silme defterinde otel/talep kimliği, karar tarihi ve tamamlanma kaydını tutar. Yedek geri yüklenince bu defteri daha yeni silmeler dahil tekrar uygula; defter uzlaştırılmadan erişim açılmaz. Sentetik izole karantina provasında `scripts/privacy-erase-recovery.sh CONTAINER HOTEL_ID REQUEST_ID` ilgili talep ve olayların serbest metinlerini temizler, takip anahtarını iptal eder ve tamamlanmayı kaydeder. Operasyonel anonymize edilmiş olay zamanları korunur. Gerçek silme kapsamı, saklama ve yetkili işletmeci otel teyidi bekler; üretim verisinde prova yapılmaz.

İşletim loglarında yalnız hata kodu, sayılar, ortam ve sürüm kullan; istek gövdesi, URL fragmenti, oturum/davet/takip anahtarı, misafir ve iç notlar loglanmaz. Ters proxy de query/body/authorization/cookie kaydı tutmamalı; açığa çıkma bulgusunda ilgili anahtar iptal edilir. İndirilen kişisel veri yetkili, şifreli depoda tutulur.


### R4 otel kapanış defteri

Kurtarma fence, her restore sonrası erişim uzlaştırma zamanı boş kalacak şekilde sıfırlanır. Eski yedekte güncel kapanış bilgisi bulunmayabilir. Yeni migration uygulanmadan ve güncel bağımsız kapanış defteri yetkili işletmeci tarafından [otel ayrılış yordamıyla](HOTEL-OFFBOARDING.md) uzlaştırılmadan API başlatılamaz; gerçek ortamda hiçbir eski kapanmış otelin erişimi yeniden açılmaz. Silme defteri ayrıca uzlaştırılır.
