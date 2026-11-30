# Tellboss geliştirme kuralları

Türkçe çalış. Tellboss 2.0 geliştirme dalı `v2`. İlk okumada [README](README.md) üzerinden projeyi tanı, [ROADMAP](ROADMAP.md) üzerinden aktif adımı bul. [Master plan](docs/MASTER-PLAN.md) görev kapsamını ve bağımlılıkları, [prompt rehberi](docs/PROMPTS.md) yürütme formatını açıklar. Sonraki oturumlarda yalnızca değişen durum satırını, aktif paketi ve ilgili sözleşmeyi oku.

## Görev seçimi

1. İstenen çalışma biçimini belirle. “Promptunu ver” planlama, “FAST uygula” geliştirme, “R…-FINAL’ı çalıştır” roadmap kapanışıdır.
2. Repo, dal, başlangıç commit’i ve çalışma ağacını kontrol et. Mevcut kullanıcı çalışmasını koru. Çakışan yerel iş varsa güncel `v2` tabanından ayrı bir çalışma ağacı kullan.
3. Kullanıcının seçtiği adımı ve önkoşullarını doğrula. “Sıradaki” denmişse ROADMAP’teki hazır adımı seç. Aynı roadmap içinde uygulanmış önkoşul, yol açar. Roadmap geçişinde önceki FINAL kararını kullan.
4. Adresler kalıcıdır. Bir `R.Y.A` adımı ve altındaki `G` görevleri bir uygulama paketi oluşturur. Koşullu yolları yalnızca master plandaki açılma şartı sağlandığında dahil et.

## FAST

- Aktif paketi ilk gerçek kullanıcı veya geliştirici giriş noktasından sonuca kadar uygula. Ortak veri/API sözleşmesi değişirse etkilenen adımların adresini ROADMAP’e yaz.
- Değişen alana göre [README komut rehberindeki](README.md#komut-rehberi-repo-kökünden) FAST kapsamını seç: yalnız belge için içerik, referanslar ve Git farkı; web/API için etkilenen paket; ortak sözleşme için sözleşme ve tüm tüketiciler; Prisma şeması için şema doğrulaması ve API uyumu. Kapsamlar birleşirse aynı kontrolü tekrarlama. Ortak altyapı veya CI değişikliklerinde bütün ilgili kapsamları seç. FAST veritabanına migration/seed uygulamaz; gerekli geliştirme veri işlemleri ayrı ve bilinçli yürütülür. Teknik kontrolde ortaya çıkan sorunları aynı adımda çöz.
- Fonksiyonel kabul, tarayıcı senaryoları, bütünleşik regresyon ve stabilizasyon ilgili FINAL’a aittir. Paket sırasında kapsamlı rapor veya puanlama üretme.
- Adımın ROADMAP satırını `UYGULANDI` olarak güncelle ve paketi tek anlamlı commit ile teslim et. İlerlemeyi durduran bir önkoşul eksikse satırı `BLOKE` yap ve eksik önkoşulu belirt. İlgisiz dosyaları commit dışında tut.
- Sonucu en fazla beş satırda ver. Adres ve durum, teknik kontrol, FINAL’a kalan doğrulama, gerçek commit ve varsa engel. Başka pakete yalnız kullanıcının toplu yürütme talebiyle geç.

## FINAL

Roadmap’in kapanış senaryolarını doğrulanacak commit ve ortamla birlikte, [README komut rehberi](README.md#komut-rehberi-repo-kökünden) ve [test standardı](docs/TESTING.md) üzerinden ayrı oturumda çalıştır. Otomatik kontrol sonucu tek başına kabul kararı değildir. Bulguya görev kimliği ata, kapsam içindeki hatayı düzelt ve etkilenen senaryo ile bağımlı kritik akışları yeniden doğrula. Tek kapanış kaydında kanıtı, açık işleri ve `GEÇ`, `DÜZELT` veya `DIŞ KANIT BEKLİYOR` kararını bildir. Yalnız doğrulanan adımları `DOĞRULANDI` yap. Saha, canlı yayın ve ödeme durumları kendi kanıtlarıyla güncellenir.

## Proje hafızasını güncelleme

İlerlemeyi ROADMAP'te, kapsam değişikliğini sahibi olan belgede, yürütme talimatını ilgili pakette tut. Devirde başlangıç ve bitiş referansları için Git geçmişini kullan. Aynı durum bilgisini başka bir belgeye kopyalama. Müşteri kişisel verileri, erişim anahtarları ve gerçek ortam parolaları yerine sentetik örnek kullan. Commit, push, birleştirme ve dağıtım için aktif kullanıcı talebinin kapsamını izle.
