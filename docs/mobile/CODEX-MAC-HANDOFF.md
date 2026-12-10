# TellBoss — MacBook Codex devam promptu

Aşağıdaki metni MacBook'ta yerel erişimi olan yeni Codex oturumuna yapıştır.

---

TellBoss projesinin geliştirmesine MacBook üzerinde, önceki bulut oturumunun kaldığı yerden devam et. Bu yeni bir proje veya yeniden tasarım değildir.

## Kaynak ve aktif durum

- GitHub: https://github.com/duayenalper/tellboss
- Güncel kümülatif teslim dalı: `mobile-m03b-ios-handoff` (M03-B kod tabanı `51cb840`; dalın güncel HEAD'inde ek teslim belgeleri bulunabilir).
- Aktif paket: **MAC-01 — ilk MacBook/iPhone kabulü**.
- Önceki bulut aşamaları M01–M03-B yerel hazırlık ve regresyon bakımından tamamlandı; gerçek HTTPS staging, Xcode derleme, native oturum ve fiziksel Safari/iPhone kabulü açık. Üretime deployment yapılmadı.

MacBook'ta mevcut TellBoss checkout'u varsa yeniden klonlama, yerel değişiklikleri koru ve `git status -sb` ile kontrol et. Yoksa uygun bir çalışma dizininde:

```bash
git clone --branch mobile-m03b-ios-handoff https://github.com/duayenalper/tellboss.git tellboss
cd tellboss
git status -sb
git rev-parse --short HEAD
```

Mevcut checkout'ta teslim dalını fetch et, temiz çalışma ağacında bu dala geç ve güncelliğini doğrula. Kullanıcının değişikliklerini silme, reset/force push yapma. `main` üzerine doğrudan yazma.

## Öncelikle okunacak proje hafızası

Sırasıyla:
1. `AGENTS.md`, `docs/dev/STATE.md`, `docs/dev/advance.md`
2. `docs/acceptance/MAC-01.md`, `docs/acceptance/M03.md`, `docs/acceptance/M02.md`
3. `docs/mobile/IOS-ROADMAP.md`, `docs/mobile/MAC-01-RUNBOOK.md`, `docs/mobile/NATIVE-SESSION.md`, `docs/mobile/CONNECTION-CONTRACT.md`, `docs/mobile/STAGING-RUNBOOK.md`
4. `apps/operator/README.md`, `apps/operator/package.json`, `apps/operator/capacitor.config.ts`, `apps/operator/ios/` ve gerekli mevcut kaynaklar.

## İlk somut görev (MAC-01, bölüm 1)

MacBook üzerinde gerçek komutlarla macOS, Xcode/SDK, Simulator runtime, Git, Node 24 LTS ve pnpm 9.15.0 erişimini doğrula. Eksikleri güvenli ve yetkili yöntemlerle çöz; gerçek Apple hesabı/Team kimliğini uydurma. Xcode ilk açılış veya lisans gibi kullanıcı müdahalesi gerektiren durumları açıkça bildir. Mevcut store/lockfile'ı koru, Linux node_modules kopyalama.

```bash
node --version
pnpm --version
xcode-select -p
xcodebuild -version
xcrun simctl list devices available
pnpm install --frozen-lockfile
pnpm --filter @tellboss/operator typecheck
node --test apps/operator/ios-api-origin.test.ts
pnpm --filter @tellboss/operator ios:sync
xcodebuild -list -project apps/operator/ios/App/App.xcodeproj
```

Runbook'taki gerçek bir Simulator UUID'sini seçerek `TellBossOperatorDev` scheme ile Debug Simulator build, install ve launch yap. Simulator için Apple Team gerekmez. TellBoss simgesi, açılış ekranı, iOS geliştirme shell'i ve safe-area görünümünü doğrula. Native oturum henüz kapalı olduğundan giriş ekranı bekleme; bu bir bilinçli kabul sınırıdır. Xcode derleme hatalarını gerçekten teşhis et ve kapsam dahilinde gider.

## Sonraki adımlar (kullanıcı "devam et / sıradaki adıma geç" dediğinde)

- Yetkili gerçek HTTPS staging (izole PostgreSQL, snapshot, test mail) adresleri ve health/live + ready. Staging yoksa shell derlemesini yap, gerçek bağlantıyı bekleyen olarak kaydet. Sahte adres veya erişim bilgisi üretme; TLS/ATS/CORS politikalarını gevşetme.
- `NATIVE-SESSION.md` sözleşmesine göre iOS SDK ile dar kapsamlı native HTTPS session transport geliştir ve doğrula (platform yönetimli oturum, JavaScript'e cookie/token taşımama, web auth ve tenant/rol kuralları korunur). Mevcut genel HTTP bridge dev shell'de bilinçli kapalıdır. Native giriş ancak güvenli bağlantı doğrulandıktan sonra açılmalı.
- Gerçek sentetik staging personeliyle giriş, /me, logout/iptal, uygulama kapanıp açılması ve bağlantı geri dönüşü; Cafe Guest Safari QR → native Operator mutfak tahtası → sipariş durumları; Hotel oda/department talepleri ve oda servisi; gerçek iPhone Safari QR, klavye, safe-area ve offline snapshot.
- MAC-01 kabulü tamamlanmadan M04'e geçme. Fiziksel iPhone için yetkili Apple hesap/signing gerekebilir; Simulator aşamasını bunlar olmadan tamamla. Release/Archive şu an kapalı; TestFlight/App Store ileride M08.

## Değişmez sınırlar ve çalışma biçimi

Operator mevcut React/Vite + Capacitor 9.1.1 + SPM, iOS 16 deployment target taslağı; Guest browser/PWA olarak kalır. Marketing, NestJS/Prisma/PostgreSQL, Cafe/Hotel ürün mantığı, plan/rol/yetki matrisi korunur. Legacy `backend/` ve `mobile-app/` dondurulmuş. Yeni ürün özellikleri, framework, gereksiz bağımlılık yükseltme veya production deployment yapma.

Her oturumda önce STATE oku, yalnız bir sonraki somut adımı gerçekten uygula, ilgili gerçek testleri çalıştır, başarılı ve başarısız sonuçları ayır. Kullanıcı istemedikçe ekran görüntüsü alma. `docs/acceptance/MAC-01.md` ve `docs/dev/STATE.md` güncelle, anlamlı commit oluştur, uygun geliştirme dalına push et. Gizli bilgiler, kişisel Apple kimliği, gerçek müşteri verileri, yerel DB/volume, build/cache çıktıları Git'e gönderilmez. Türkçe, kısa ve somut durum raporu ver. Harici kabul veya yetki eksikse açıkça belirt; yalnız plan sunmakla yetinme.

**Şimdi MAC-01 bölüm 1'e başla: MacBook ve Xcode ortamını doğrula, gerçek Debug Simulator derlemesini yap ve sonucu kaydet.**

---
