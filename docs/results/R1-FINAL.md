# R1-FINAL · Bir talebin baştan sona çözülmesi

**Karar: GEÇ.** 1 Aralık 2026 (UTC). Bu kayıt sentetik yerel kabul kanıtıdır; pilot, fiziksel kart veya üretim kabulü değildir.

## Aday ve ortam

- Repo: `duayenalper/tellboss`, yerel `v2`; başlangıç ve sınanan kod: `a5106c1f326bca4efe403a907dee030a65b97f73`. Başlangıç ağacı temiz, R0 kapanışı `5fa6dcc340d14c45962663ba999fc91e8c4de741` adayın atasıdır.
- Aday detached temiz worktree'de sınandı. Linux 6.18.57, Node.js 24.22.3, pnpm 11.25.0, Docker 29.9.2, Compose v2.40.3, PostgreSQL 17, Prisma 6.19.3, Next.js 16.4.6; Playwright/Chromium 156.0.8078.79. Misafir 360×800 dokunma emülasyonu, personel ayrı masaüstü tarayıcı bağlamları.
- Varsayılan pnpm store dizini ortamda bulunmadığından yazılabilir store ile kilitli kurulum tamamlandı. README örnek ortam dosyaları, QR anahtarı komutu, `pnpm check:fast -- all` (Prisma, OpenAPI, tüm tüketicilerin tip kontrolü ve belgeler), `pnpm build` başarılı. R1'e özel FINAL komutu yok; mevcut yedi API birim test betiğinde toplam 15 test başarılı.
- Ayrı Compose projeleri ve boş test PostgreSQL veritabanlarında 10 migration uygulandı, iki seed çağrısı sonrası iki otel ve iki 304 odası sayıldı; sentetik yönetici, aynı departmandan iki görevli, ayrı departmandan görevli ile test edildi. Günlük PostgreSQL volume'u kullanılmadı.
- Ana iki çalışma: `tellboss-r1-final-3846814c45`, `tellboss-r1-final-973536e22e`; sınır çalışmaları `tellboss-r1-boundary-74d243d9ad`, `tellboss-r1-boundary-5327d9b3c5`, `tellboss-r1-boundary-ee202a9919`, `tellboss-r1-boundary-e597378f35`; tarayıcı üyelik çalışması `tellboss-r1-final-policy-ba2994a5aa`. Gizli anahtarlar ve oturum bilgileri bu kayda alınmadı.

## Sekiz adımın kanıtı

| Adım | Gözlenen kabul kanıtı |
|---|---|
| R1.Y1.A1 | Gerçek davet kabulü, test DB'sinde süre sonuna getirilen davette 410, yenilenmiş davet kabulü, kabul tekrarı 409. Aynı hesap iki farklı otelde ayrı role bağlandı; tarayıcıda yönetici ve departman personeli rolü değişti, oturum çıkışı API'de 401. |
| R1.Y1.A2 | Tarayıcıda yönetici eylemleri diğer otelin departman personeli rolüne taşınmadı; pasifleştirilen üyelik açık oturumda erişimi kaybetti, diğer otelin seçimi çalıştı. Aynı otelde teknik personelin havlu kuyruğu boş; diğer otelin kayıt kümesi ayrık. Aynı hesap resepsiyon rolüyle A otelinde üç kayıt ve bir üstlenilebilir iş, B otelinde teknik rolüyle boş kuyruk gördü. Otel değişimi sonrası önceki otelin eski üstlenme eylemi 403 döndü ve iş AÇIK kaldı. Üstlenme ve çözüm izin politikası birim testleri geçti. |
| R1.Y2.A1 | Aynı kodlu 304 iki otelde bağımsız. İlk otelde kat hizmetleri pasifleştirildi; sonradan açılan havlu resepsiyona, B otelinde iki havlu kat hizmetlerine gitti. Veri sorgusu önceki kayıtları korudu. |
| R1.Y2.A2 | Yönetici gerçek QR PNG'sini üretti; jsQR ile çözülen içerik ekrandaki bağlantıyla eşleşti. Yeniden açılış ve yazdırma aynı kartı korudu. A kartı yenilendiğinde eski açılış 410, yeni kart 304, B kartı çalışıyor; eski talebin takibi bağımsız. |
| R1.Y3.A1 | Mobil misafir formunda gerçek kategori seçilip havlu açıldı; ikinci ana koşuda ilk web gönderiminin sunucu yanıtı kaybedildi, ekrandaki yeniden deneme başarılı. Ayrı istemciler eşzamanlı aynı gönderim niyetiyle aynı yanıtı aldı; ana kayda ek olarak yalnız bir talep ve bir OPENED olayı oluştu; yeni niyet üçüncü talep ve ayrı takip aldı. |
| R1.Y3.A2 | Aynı odadaki havlu ve klima bağımsız takipte doğru kendi kategorisini gösterdi. QR yenilemesi mevcut takipleri kapatmadı. Tek iptal ve süre bitişi 404; her iki durumda aynı niyetin yeni aktif oda QR'ıyla tekrarında takip null; diğer otel bağlantısı çalıştı. |
| R1.Y4.A1 | Aynı kayda iki yetkili görevlinin eşzamanlı HTTP isteği: biri CLAIMED, diğeri UNAVAILABLE, ikisinin dönen satırı aynı sahip ve ilk üstlenme zamanı; PostgreSQL'de 1 CLAIMED olayı. Kazananın tekrarı aynı satırı verdi, kaybeden kuyruk yenilemesinde kazananı gördü. Misafir İŞLEMDE gördü. |
| R1.Y4.A2 | Kazanan gerçek detay formuna “Havlunuz teslim edildi” ve “Vardiya notu R1-304” yazdı. İlk çözüm yanıtı kaybı simüle edildi; aynı form tekrarı başarıyla önceki kaydı gösterdi. Diğer görevlinin çözümü reddedildi; farklı metin 409. 1 RESOLVED olayı, ilk açılış/üstlenme zamanı korunmuş. Misafirin ilk bağlantısı ÇÖZÜLDÜ ve yalnız teslim mesajını gösterdi; iç not ve görevli adı ekranda yok, API yalnız category/status/updatedAt/guestMessage alanlarını döndü. |

## Eşzamanlılık ve yeniden deneme kanıtı

- İki HTTP isteği ayrı çalışan iş parçacıklarında aynı bariyerden bırakıldı; gerçek NestJS ve PostgreSQL kullanıldı. Bu, ardışık iki tıklama kontrolü değildir. İki ana koşuda aynı sonuç gözlendi.
- Aynı gönderim niyetinde önce bir kayıtlı ana talep vardı; eşzamanlı çift gönderim sonrası toplam 2 talep/2 OPENED, bilinçli yeni niyet sonrası 3 talep. İlk ana talep QR formundaki yanıt kaybından sonraki tekrar dahil tek ana kayıt olarak kaldı.
- Ana talep için iki görevlinin isteğinde tek sahiplenme olayı (SQL sayımı: 1), API'de tek sorumlu ve tek ilk üstlenme zamanı. Kazanan ve kaybedenin dönen satırları eşit, kazananın yeniden isteğinde değişmedi.
- Çözümde kayıp yanıt simülasyonu sunucuya gerçek kayıt yazma fırsatı verip web yanıtını keserek yapıldı. İlk başarılı işlem ve aynı metinli tekrar sonrası SQL RESOLVED sayısı 1. Sonraki farklı metin isteği 409; misafir yanıtında ilk açık mesaj korunmuş. Aynı talebin açılış ve ilk üstlenme zamanları değişmedi, son güncelleme çözüm zamanı ile aynı.

## Bulgular ve dış kanıt

- Başlangıçta varsayılan pnpm store yolu olmayan ortamda ENOENT oluştu; mevcut yazılabilir store ile temiz kurulum tamamlandı. Bu ortam kaynaklı işlem düzeltmesidir, ürün kodunda değişiklik yapılmadı. Sınanan son kod başlangıç adayının aynısıdır.
- Fiziksel basılı QR taraması ve gerçek cihaz/otel operasyon gözlemi R3 pilot girişine aittir. Buradaki yazılımsal QR decode ve mobil emülasyon fiziksel cihaz kanıtı değildir.
- GitHub Actions çalıştırma listesi boş gözlendi; yerel `v2` GitHub referansından ileride. Uzaktaki workflow başarısı iddia edilmez, push veya dağıtım yapılmadı.

- Test süreçleri, yalnız bu oturumun Compose projeleri/volume’ları ve worktree kaldırıldı. Günlük geliştirme volume’u korundu.

**Geçiş:** R2.Y1.A1 · Yönlendirme ve yeniden atama. R2 bu kapanışta başlatılmadı.
