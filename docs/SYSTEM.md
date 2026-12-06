# TellBoss — Son sistem yapısı

Bu belge ürün + teknik mimariyi sabitler. Pazarlama dili `web/src/data/site.ts` → `productCopy` ile uyumludur.

## Tek cümle

Ücretsiz katmanda statik kart menü; Plus/Premium’da aynı misafir web yüzeyi canlı API’ye bağlanır. Misafir app indirmez. Tahsilat işletmede. TellBoss aboneliği siteden alınır.

## Ürün merdiveni

| Plan | Kim için | Ne açılır | Altyapı |
| --- | --- | --- | --- |
| **Standart** (ücretsiz) | Kafe & otel | PDF → kart menü, menü-only QR (masa/oda), basit istek→mail | Statik yayın (`menu.json`) · yazma yok |
| **Plus** (ücretli 1) | Kafe: sipariş · Otel: oda istekleri | Masa/kasa QR sipariş + kod + canlı tahta; oda istek kataloğu + departman kuyruğu | Misafir web + API + patron paneli |
| **Premium** (ücretli 2) | Kafe vitrin · Otel portal | Sold-out, günün fırsatı, garson/hesap, sezon menü, masa etiketleri, TR/EN; misafir portalı + oda servisi | Aynı yüzey + plan feature flag |

**Sabit sınırlar**

- Self-serve yayın paneli yok (bu sürüm): canlı QR’ı TellBoss kurar.
- Misafir ödemesi / kart gateway yok.
- Üyelik yok; lead → e-posta başvurusu.

## Yüzeyler (kim ne kullanır)

```
tellboss.com (statik)
  pazarlama + /menu-araci + başvuru

/m/:slug  (misafir web — QR hedefi)
  Standart → salt okunur menu.json
  Plus/Premium → aynı UI + canlı API

/panel    (patron / personel — web, sonra PWA)
  tahta, kuyruk, sold-out, menü düzenleme (plan kilidi)

backend/  (NestJS + Prisma — mevcut omurga genişler)
  auth (sadece işletme), orders, requests, venues, plans

mobile-app/  (Expo — erken şikâyet prototipi)
  şimdilik ikincil; patron paneli web/PWA öncelikli
  native app yalnızca push/offline ihtiyacı netleşince
```

## Veri modeli (hedef)

İşletme birimi: **Venue** (`slug`, `plan`, `vertical`: cafe | hotel).

- `Menu` / `MenuSection` / `MenuItem` — Standart’ta yayın anında dondurulmuş JSON da olabilir.
- `Order` + `publicOrderCode` + durum (alındı → … → tamamlandı) — Plus kafe.
- `Request` (eski `Complaint` omurgası) + `Department` + durum (açık → işlemde → çözüldü) — Plus otel.
- `FeatureFlags` plan’dan türetilir (sold-out, portal, i18n, …).

Mevcut `backend` Hotel / Department / Complaint / User şeması Plus otel kuyruğunun çekirdeğidir; Venue + Order + Menu katmanları eklenerek genişletilir.

## Yayın akışı

1. İşletme `/menu-araci` ile PDF’yi kart menüye çevirir → `.menu` / önizleme.
2. Başvuru maili → TellBoss kurulum.
3. Standart: `slug` altına statik `menu.json` (+ görseller) yayınlanır; QR → `/m/:slug`.
4. Plus/Premium: aynı `slug` canlı moda alınır; plan bayrakları açılır; patron `/panel` kullanır.
5. Abonelik ödemesi (TellBoss ücreti): web (iyzico/Stripe). App Store IAP yok.

## Maliyet ilkesi

| Parça | Strateji |
| --- | --- |
| Pazarlama + dijitalleştirici | GitHub Pages / statik · ~0 |
| Standart menü yayın | Statik object/hosting · ~0 |
| Plus/Premium API | Nest (veya sonra edge) + Postgres · yalnız ücretli müşteri trafiği |
| Patron native | Ertele; PWA yeterli |

## Bilinçli kararlar (neden böyle)

1. **Statik → dinamik “dönüştürücü app” yok.** Aynı misafir URL’si; plan değişince backend bağlanır.
2. **Misafir her zaman web.** QR = tarayıcı. App Store sürtünmesi yok.
3. **Patron önce web/PWA.** Mutfak/resepsiyon tablet tarayıcı; native sonra.
4. **Ödeme web’den.** B2B fatura; store kesintisi yok.
5. **Mevcut Nest + Expo atılmaz.** Otel kuyruğu omurgası korunur; kafe sipariş ve menü yayın katmanı eklenir.

## İnşa sırası

1. `slug` + `menu.json` sözleşmesi + `/m/:slug` misafir yüzeyi (Standart).
2. Plus kafe: sipariş API + `publicOrderCode` + `/panel` tahta.
3. Plus otel: Request kataloğu (Complaint evrimi) + departman paneli.
4. Premium flag’leri: portal, oda servisi, vitrin.
5. Abonelik checkout (web).
6. Self-serve yayın (bilinçli olarak en son).

## Repo haritası

| Klasör | Rol |
| --- | --- |
| `web/` | Pazarlama + menü aracı + (hedef) misafir/panel SPA |
| `backend/` | Nest API + Prisma (auth, departments, complaints → genişleyecek) |
| `mobile-app/` | Erken patron/şikâyet prototipi · ikincil |
| `ops/` | `.menu` çözümleme / kurulum araçları |
| `docs/SYSTEM.md` | Bu belge — kaynak gerçek |
