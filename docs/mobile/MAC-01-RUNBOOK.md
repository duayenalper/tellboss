# MAC-01 — MacBook'a ilk teslim ve cihaz kabulü

Bu belge bulutta hazırlanmış Debug iOS projesini Mac'e taşır. **Linux sync,
Xcode derlemesi veya iPhone kabulü değildir.** Üretim deployment yapılmaz.

## 1. MacBook hazırlığı (önce shell; staging erişimi şart değil)

- Xcode: MacBook/macOS ile uyumlu güncel Xcode, Swift tools 6.0 ve gerekli iOS SDK.
  Capacitor 9.1.1 kullanılır; template deployment target iOS 16.0. Kullanılabilir
  SDK/simulator sürümünü Mac'te doğrula (sürüm tahmini, cihaz uyumluluğu değildir).
- Xcode ilk açılışını tamamla; Settings → Platforms/Components üzerinden uygun
  iOS Simulator runtime indir. `xcode-select -p`, `xcodebuild -version`,
  `xcrun simctl list devices available` çıktısını doğrula.
- Git, Node.js 24 LTS, pnpm 9.15.0. Corepack varsa
  `corepack pnpm --version`; yoksa resmi Node/pnpm kurulum yöntemi.
  Python 3 isteğe bağlıdır; statik Python kontrolü için Pillow gerekir (venv).
- Apple Team veya ödeme bilgisi Simulator için gerekmez. Fiziksel iPhone için
  Xcode'da yetkili Apple hesabı, Developer Mode, uygun signing/provisioning ve
  kullanılabilir test bundle ID gerekir. Taslak ID tahsis edilmiş değildir.
  Kimlik bilgilerini sohbet/depo/env dosyasına yazma; Xcode hesabı üzerinden yönet.

## 2. Git ve bağımlılıklar

Yeni çalışma dizininde:

```bash
git clone --branch mobile-m03b-ios-handoff https://github.com/duayenalper/tellboss.git tellboss
cd tellboss
git status -sb
git rev-parse --short HEAD
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm --filter @tellboss/operator typecheck
node --test apps/operator/ios-api-origin.test.ts
pnpm --filter @tellboss/operator ios:sync
```

Depo zaten varsa yeniden klonlama/reset yapma; `git status -sb`, mevcut değişiklikleri
koru, bu dalı fetch et ve temiz çalışma ağacında geç. `node_modules` veya Cloud
Linux build dosyalarını Mac'e kopyalama; lockfile'dan Mac için kur.

İsteğe bağlı paket bütünlüğü doğrulaması:

```bash
python3 -m venv .venv-ios
source .venv-ios/bin/activate
python -m pip install Pillow
python scripts/operator-ios-package-check.py
deactivate
```

Venv'i Git'e ekleme. `ios:sync` ayrı `dist-ios/` üretir; `dist/` web çıktısına
dokunmaz. Native bundle'ın üretilen config ve SPM bağları yeniden oluşturulur.

## 3. İlk Simulator Debug build

```bash
xcodebuild -list -project apps/operator/ios/App/App.xcodeproj
xcrun simctl list devices available
# Gerçek uygun Simulator UUID'sini listeden seçip kendi terminalinde ata:
# export SIMULATOR_ID=...
xcodebuild -project apps/operator/ios/App/App.xcodeproj \
  -scheme TellBossOperatorDev -configuration Debug \
  -destination "id=${SIMULATOR_ID:?Simulator UUID gerekli}" \
  -derivedDataPath /tmp/tellboss-operator-derived CODE_SIGNING_ALLOWED=NO build
xcrun simctl bootstatus "$SIMULATOR_ID" -b
xcrun simctl install "$SIMULATOR_ID" /tmp/tellboss-operator-derived/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch "$SIMULATOR_ID" com.tellboss.operator.dev
```

Simulator'ı Xcode/Simulator uygulamasından önce boot et; `bootstatus` bekleme
kontrolüdür. Alternatif: `pnpm --filter @tellboss/operator ios:open`, scheme
TellBossOperatorDev + iPhone Simulator seç, Run. Build/signing hatasını
kaydet ve düzelt; imzalama mekanizmasını cihazda kapatma.

Beklenen: TellBoss T simgesi, koyu açılış ekranı, Operator iOS geliştirme
önizlemesi. Offline shell giriş alanı göstermemeli, ağ çağrısı yapmamalı.
Çentik/safe area ve dönüşlerde görünümü kontrol et. Bu adım **shell kabulüdür**;
işletme hesabı girişi veya iş akışı kabulü değildir. Release/Archive şimdilik
Swift koşulu ile kapalıdır; bu koşulu yayın kapısı geçmeden kaldırma.

## 4. HTTPS staging erişimi (bağımsız açık kapı)

Yetkili, kalıcı HTTPS staging API + ayrı DB, Guest/Operator web hostları,
snapshot ve test mail gereklidir. M01-C [runbook](STAGING-RUNBOOK.md) uygulanır.
Cloud preview adresleri gerçek staging/native API yerine kullanılmaz.
Gerçek URL tahsis edilmeden adres uydurma. Yetkili HTTPS adresi çevresel
değişken olarak verilir; secret değildir ve uygulama bundle'ına girer.
TLS doğrulaması ve ATS açık kalır.

```bash
# Gerçek staging origin'ini kullanıcı/yetkili sağlayıcı belirler:
# export TELLBOSS_IOS_API_ORIGIN=https://<yetkili-staging-host>
curl --fail --silent --show-error --max-time 15 "${TELLBOSS_IOS_API_ORIGIN:?yetkili HTTPS origin gerekli}/health/live"
curl --fail --silent --show-error --max-time 15 "$TELLBOSS_IOS_API_ORIGIN/health/ready"
pnpm --filter @tellboss/operator ios:sync:staging
# Pillow venv isteğe bağlı doğrulama (oluşturulduysa):
.venv-ios/bin/python scripts/operator-ios-package-check.py
```

Bir önceki Debug build komutunu yeniden çalıştır; staging adresi ekranda
görülmeli. Adres doğrulama, HTTPS yapılandırma ve shell sync **oturum testi
değildir**. Native login şimdilik kapalı; staging shell API çağrısı yapmaz.

## 5. Native oturum kararı / MAC-01 devam işi

[Native bağlantı sözleşmesi](NATIVE-SESSION.md) esas alınır. Mac'te gerçek
iOS SDK ile kısıtlı native transport geliştirilip ayrı test edilmeden
giriş ekranını açma. Web cookie, strict CORS, tenant ve rol kontrolleri
değişmez. Native session onayından önce M04'e geçme.

Staging ve transport hazır olduğunda gerçek sentetik test personeli/misafir
verileriyle şu kabul matrisi tamamlanır:

| Akış | Beklenen |
| --- | --- |
| Debug Simulator açılış / offline shell | App yüklenir, parola istemez, uygulama kapanmaz |
| HTTPS staging TLS / sağlık | Sertifika doğrulanır; API live+ready, ayrı DB |
| Native oturum | Login → /me → app kapanıp açılması → logout; sunucu iptali ve hatada güvenli bildirim |
| Premium Cafe | iPhone Safari'de masa QR, sipariş → native mutfak tahtası → hazırlama/teslim |
| Plus/Premium Hotel | Oda QR → oda isteği/oda servisi → native departman/sipariş kuyruğu |
| Ağ kesintisi ve dönüş | Gönderim tekrarında idempotency ve görünür hata; poll ile güncellenme |
| Guest gerçek iPhone Safari | 320–430 px testlerine ek kamera QR, gerçek klavye/safe-area, reload, offline snapshot |
| Roller ve paketler | Yetkili personel ekranları ve mevcut plan kuralları; gerçek müşteri/ödeme yok |

Kayıt: Xcode/macOS/Simulator/iPhone sürümü, branch/commit, test tarihi,
senaryo sonucunu `docs/acceptance/MAC-01.md` dosyasına yaz. Başarısızları
açık tut. Native oturum, fiziksel Safari ve cihaz kabulü gerçekten yapılana
kadar MAC-01 tamamlanmaz. Gerçek Apple Developer/TestFlight/App Store
işlemleri sonraki M08 paketidir.
