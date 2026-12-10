# @tellboss/operator

Cafe mutfak / servis tahtası (P07).

## Yerel

```bash
pnpm --filter @tellboss/operator dev
```

http://127.0.0.1:5175/login — API proxy `/v1` → `:3000`.

## Tahta

- `GET /v1/venues/:id/orders/board` (kitchen_board)
- `GET /v1/venues/:id/orders/stream` SSE + 12s poll fallback (ADR-005)
- Transition: optimistic `expectedVersion`

## iOS geliştirme iskeleti (M03-A)

Yalnız Operator için Capacitor 9.1.1 (Core/CLI/iOS aynı kesin sürüm),
Node.js 24 LTS ve pnpm 9.15.0. Native proje Swift Package Manager kullanır.
Taslak bundle ID `com.tellboss.operator.dev`, ortak Xcode scheme
`TellBossOperatorDev`, template iOS deployment target 16.0 (cihaz kabulü değildir).

```bash
# Repo kökünden; mevcut workspace store konfigürasyonunu koruyun.
pnpm install --frozen-lockfile
pnpm --filter @tellboss/operator ios:sync
python scripts/operator-ios-package-check.py
# Yalnız macOS + uyumlu Xcode:
pnpm --filter @tellboss/operator ios:open
```

`ios:add` sadece iOS projesi henüz yoksa oluşturmak içindir; depodaki
`ios/` iskeletini silip yeniden üretmeyin. `ios:sync` web build ve
Capacitor sync işlemlerini sırasıyla yapar. Kopyalanan web dosyaları, üretilen
config, yerel SPM symlink'leri ve Xcode kişisel/build çıktıları Git'e girmez.
Mac'te klon sonrası sync çalıştırın. Xcode/Swift 6 uyumluluğu (Capacitor
paketinin Swift tools sürümü 6.0) MAC-01'de doğrulanır.

Bu aşamada app shell hazırdır; gerçek HTTPS native API, oturum sözleşmesi,
marka varlıkları ve release guard M03-B'dedir. Native kurulum/oturum, imza,
Simulator, gerçek iPhone veya App Store doğrulanmış sayılmaz. Webde mevcut
`/v1` proxy ve cookie sistemi değişmedi. Guest PWA ayrı kalır.
