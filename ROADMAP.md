# Tellboss 2.0 · Yol haritası ve çalışma durumu

**İlerleme bu dosyada tutulur.** Her adımın G1–G3 işleri ve FINAL ölçütü [ana planda](docs/MASTER-PLAN.md) aynı kimlikle bulunur. Güncel uygulama kararları [karar kaydında](docs/DECISIONS.md) izlenir. Yeni oturumun başlangıç noktası [AGENTS.md](AGENTS.md).

**Sıradaki iş** R0-FINAL · R0 bütünleşik kabulü. R0.Y3.A2 geliştirme komutları tamamlandı; FINAL ayrı oturumda yürütülecek. İlk teknik temel referansı `589f73c`; her yeni oturum gerçek başlangıç HEAD’ini alır.

**Tabloyu güncelleme.** Bir adımda üç görev tamamlanınca durum ve teknik kontrolü aynı satıra işle. Yalnız bir alt görev tamamlandıysa kimliğini not et, adımı açık tut. Kanıt olarak kodu içeren önceki commit veya aynı commit için Git geçmişinde bulunabilen benzersiz paket mesajı kullanılabilir. Sonraki adımı hazır önkoşullar arasından seç. Roadmap geçişleri aşağıdaki FINAL kararına bağlıdır. İlk adım değiştiğinde üstteki devir bilgisini aynı değişiklikte güncelle.

`PLANLANDI → UYGULANIYOR → UYGULANDI → DOĞRULANDI`. `BLOKE` satırına önkoşulu, `DÜZELTMEDE` satırına bulgu kimliğini yaz. Teknik, saha, yayın ve ödeme kanıtlarının anlamı [kabul standardında](docs/QUALITY-MODEL.md) tanımlıdır.

## R0 · Ürün ve mühendislik temeli

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R0.Y1.A1` | İlk otelin ihtiyacını tanımla | Başlangıç | UYGULANDI | [Pilot ihtiyaç kaydı](docs/pilot/ilk-otel.md); dört rol, iki vaka, ölçüler ve varsayımlar kontrol edildi; saha teyidi bekliyor. |
| `R0.Y1.A2` | İlk sürüm sözleşmesi | R0.Y1.A1 | UYGULANDI | [Ürün sözleşmesi](docs/PRODUCT.md); iki vaka, yetkiler, alan görünürlüğü ve geçişler kontrol edildi. Saha kararları açık; R0.Y2.A2 ve R0.Y3.A1 için girdi. |
| `R0.Y2.A1` | Geliştirme alanı | Başlangıç | UYGULANDI | [Yerel geliştirme](README.md#yerel-geliştirme); kilitli kurulum, tip/derleme, PostgreSQL hazır olma, API ve web yanıtı, API kesintisi ve süreç hata kodu kontrol edildi. Durdurma sonrası volume korundu; temiz checkout provası R0-FINAL’da. |
| `R0.Y2.A2` | İletişim ve veri sözleşmesi | R0.Y2.A1 + R0.Y1.A2 | UYGULANDI | [OpenAPI](packages/contracts/openapi.json), Prisma migration ve seed; şema, tip/derleme, sözleşme kontrolü başarılı. İki seed çalıştırması sonrası 2 otel/2 kullanıcı/2 üyelik; web Sentetik Otel A, diğer otel 403, üretim demo 401. R0.Y3.A1 ve R1.Y1.A1–A2 için girdi; kapsamlı kabul FINAL’da. |
| `R0.Y3.A1` | Misafir ve vardiya ekranlarının temeli | R0.Y1.A2 | UYGULANDI | [Yerel ekran yolları](README.md#yerel-geliştirme); TR/EN misafir formu/takip, kuyruk ve devir, ortak durum ve form bileşenleri. Web tip/derleme başarılı; ana ekran ve iki demo HTTP 200. Tarayıcı ve cihaz kabulü R0-FINAL’da. |
| `R0.Y3.A2` | Geliştirme komutları | R0.Y2.A1 | UYGULANDI | [Komut rehberi](README.md#komut-rehberi-repo-kökünden); FAST tüm kapsamlar 0, bilinmeyen kapsam 2, alt komut hatası 128. CI YAML ve betik eşleşmesi kontrol edildi; GitHub çalıştırması gözlenmedi. R0-FINAL komutu hazır, henüz çalıştırılmadı. |

## R1 · Bir talebin baştan sona çözülmesi

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R1.Y1.A1` | Personelin otele giriş yapması | R0-FINAL | PLANLANDI | — |
| `R1.Y1.A2` | Roller ve görünürlük | R1.Y1.A1 | PLANLANDI | — |
| `R1.Y2.A1` | Operasyon tanımları | R1.Y1.A2 | PLANLANDI | — |
| `R1.Y2.A2` | Odaya özel QR yaşam döngüsü | R1.Y2.A1 | PLANLANDI | — |
| `R1.Y3.A1` | Talep açılışı | R1.Y2.A2 + R0.Y3.A1 | PLANLANDI | — |
| `R1.Y3.A2` | Misafir takip bağlantısı | R1.Y3.A1 | PLANLANDI | — |
| `R1.Y4.A1` | Kuyruğu gör ve görevi üstlen | R1.Y3.A1 + R1.Y1.A2 | PLANLANDI | — |
| `R1.Y4.A2` | Çözümü misafire ulaştır | R1.Y4.A1 + R1.Y3.A2 | PLANLANDI | — |

## R2 · Vardiyalar boyunca güvenilir işletim

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R2.Y1.A1` | Yönlendirme ve yeniden atama | R1-FINAL | PLANLANDI | — |
| `R2.Y1.A2` | Bekleme, itiraz ve kapanış | R2.Y1.A1 | PLANLANDI | — |
| `R2.Y2.A1` | Hedef süre hesabı | R1-FINAL | PLANLANDI | — |
| `R2.Y2.A2` | Teslim ve gecikme | R2.Y2.A1 + R2.Y1.A1 | PLANLANDI | — |
| `R2.Y3.A1` | Personelin günlük iş ekranı | R2.Y1.A2 + R2.Y2.A1 | PLANLANDI | — |
| `R2.Y3.A2` | Yönetici görünümü ve dil | R2.Y3.A1 + R2.Y2.A2 | PLANLANDI | — |

## R3 · Gerçek otelde sınırlı pilot

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R3.Y1.A1` | Pilot ortamı | R2-FINAL | PLANLANDI | — |
| `R3.Y1.A2` | Veri kurtarma ve gizlilik | R3.Y1.A1 | PLANLANDI | — |
| `R3.Y2.A1` | Pilot oteli yapılandır | R2-FINAL | PLANLANDI | — |
| `R3.Y2.A2` | Sınırlı kullanımı yürüt | R3.Y2.A1 + R3.Y1.A2 | PLANLANDI | — |
| `R3.Y3.A1` | Pilotu ölç | R3.Y2.A1 | PLANLANDI | — |
| `R3.Y3.A2` | Pilot sonucunu karara çevir | R3.Y2.A2 + R3.Y3.A1 | PLANLANDI | — |

## R4 · Ücretli müşteri ve genel satışa çıkış

| Adım | Çıktı | Önkoşul | Durum | Kontrol / kanıt |
|---|---|---|---|---|
| `R4.Y1.A1` | Yeni oteli bağımsız aç | R3-FINAL | PLANLANDI | — |
| `R4.Y1.A2` | Müşteri yönetimi ve ayrılış | R4.Y1.A1 + R3.Y1.A2 | PLANLANDI | — |
| `R4.Y2.A1` | İlk ticari teklif | R3-FINAL | PLANLANDI | — |
| `R4.Y2.A2` | Abonelik ve tahsilat | R4.Y2.A1 + R4.Y1.A1 | PLANLANDI | — |
| `R4.Y3.A1` | Operasyon sorumluluğu | R3-FINAL | PLANLANDI | — |
| `R4.Y3.A2` | Satışa açılacak sürüm | R4.Y3.A1 + R4.Y1.A2 + R4.Y2.A2 | PLANLANDI | — |

## Kapanış kararları

Ayrıntılı senaryo ve düzeltme adresleri [TESTING.md](docs/TESTING.md) içinde yer alır. Tamamlandığında sonuç belgesine ve doğrulanan commit’e burada bağlantı verilir.

| Kapı | Karar | Kanıt |
|---|---|---|
| R0-FINAL | Bekliyor | — |
| R1-FINAL | Bekliyor | — |
| R2-FINAL | Bekliyor | — |
| R3-FINAL · PİLOT-GİRİŞ | Bekliyor | — |
| R3-FINAL · PİLOT-ÇIKIŞ | Bekliyor | — |
| R4-FINAL · TİCARİ KABUL | Bekliyor | — |

R4’te satışa hazır olma, canlı sürümün gözlenmesi ve ilk ödeme ayrı tarih ve kanıtlarla kaydedilir. Bugünkü planlama aşamasında üçü için de operasyon kaydı yoktur.

## Koşullu yollar

Açılış nedenini, kapsamını ve dönüş noktasını [ana planın 6. bölümünde](docs/MASTER-PLAN.md) ilgili kimlikle bul. Koşul gerçekleştiğinde adımın sorumlusunu ve dayanağını bu tabloya ekle.

| Adım | Kapsam | Başlangıç durumu |
|---|---|---|
| X1.Y1.A1 | Personel mobil uygulaması | Koşul bekliyor |
| X2.Y1.A1 | PMS bağlantısı | Koşul bekliyor |
| X3.Y1.A1 | Otomatik ödeme | Koşul bekliyor |
| X4.Y1.A1 | Olay dağıtımını büyütme | Koşul bekliyor |
| X5.Y1.A1 | Serbest metin sınıflandırma | Koşul bekliyor |
