# TellBoss — Tam sistem açıklaması (AI ve insan için kanon)

Bu metin TellBoss’u **sıfır bilgisi olan bir yapay zekânın** okuyup doğru sistem önerisi, ürün kararı ve teknik tavsiye üretebileceği şekilde yazar.  
Çelişki olursa bu belge + `web/src/data/site.ts` (`productCopy`, `plans`, `featureMatrix`) esastır. Teknik özet: `docs/ARCHITECTURE.md`.

**Nasıl kullan (AI):**  
1) Önce kimlik, kapsam içi/dışı ve üç paketi oku.  
2) Öneri üretirken §16 “Karar ilkeleri” ve §17 “Öneri oyun kitabı”na uy.  
3) Mevcut pazarlama sitesini ve menü aracını bozmayı önerme; platform yeşil alan kurulur.  
4) Dikey genişletme, misafir ödemesi, self-serve yayın, zorunlu native app önerme — bilinçli olarak kapalıdır.

---

## 1. TellBoss nedir?

TellBoss, **kafe/restoran** ve **otel/apart otel** için çok kiracılı bir **Venue işletim sistemi (Venue OS)** ürünüdür.

**Tek cümle:** Ücretsiz kart menü, sonra hesapsız QR operasyon; tahsilat işletmede; üyelik yok.

**Değer merdiveni:**
1. Önce PDF/foto menüyü güzel dijital kart menüye çevir (kanca, ücretsiz).
2. Sonra aynı QR yüzeyinde sipariş veya oda istekleri aç (Plus).
3. Sonra portal, oda servisi ve vitrin/marka aç (Premium).
4. İleride aynı misafir yüzeyinde sadakat (TellBoss Guest).

TellBoss **misafirden kart çekmez**. Yemek/oda servisi parası kasada veya odaya yazılır. TellBoss’un geliri işletmenin **aboneliğidir** (Plus/Premium).

Kurucu: Alper — tek kişilik şahıs işletmesi. Lead’ler e-posta ile gelir (`CONTACT_EMAIL` sitede). Self-serve üyelik paneli / self-serve canlı yayın paneli **bu sürümde yoktur**; canlı QR yayınını TellBoss kurar.

---

## 2. Mevcut yapı (korunacak) vs hedef platform

### Bugün repoda / canlıda olan (koru)
- **Pazarlama sitesi** (`web/`): Vite + React 19, GitHub Pages (`/tellboss/`).
- Ürün dili merkezi: `web/src/data/site.ts` → `productCopy`, `plans`, üç paket, özellik matrisi.
- **Menü dijitalleştirici** (`/menu-araci`): PDF/OCR → kategori → alt kategori → ürün kartları → önizleme → `.menu` indirme → mail ile TellBoss’a iletme.
- Misafir menü önizleme UI’si (Apple-benzeri: sticky kategori, kartlar, bottom sheet).
- Ops: sürümlü anahtarsız `.menu` paket önizleme/import; eski sealed paketler için anahtar desteği (`ops/`).
- Eski prototip: `backend/` (Nest şikâyet/departman), `mobile-app/` (Expo) — **ürün omurgası değil, referans**.

### Hedef (mevcut yapıyı bozmadan üzerine)
Pazarlama + menü aracı kalır. Yeni **TellBoss Platform** eklenir:
- `apps/guest` — misafir PWA (`/m/{venueSlug}`)
- `apps/operator` — patron/personel paneli (tahta, kuyruk)
- `apps/api` — NestJS + Prisma + Postgres (yeni domain)
- Standart menüler CDN’de `menu.json` snapshot

**Kural:** “Her şeyi sil, yeniden yaz” değil. Marketing korunur; API/Guest/Operator domain’i yeşil alan; eski şikâyet mobil/backend kopyalanmaz, fikir olarak Request modülüne taşınır.

---

## 3. Kimler için? (hedef kitle — sabit)

| Birincil | Örnek ihtiyaç |
| --- | --- |
| Kafe / restoran | Menü QR → sonra masadan/kasadan sipariş + mutfak tahtası |
| Otel / apart otel | Oda QR menü → sonra oda istekleri → sonra portal + oda servisi |

**Şimdi satışa açılmayan (ama teknik olarak yakın) dikeyler:** spa, residans, coworking, gym. Portföy **sabit**; genişletme ancak canlı Plus müşteri ve tekrarlayan talep sonrası.

**Uygun olmayan:** tam POS/ERP, marketplace, klinik kayıt sistemi, misafirin TellBoss’a kart ödediği checkout.

---

## 4. Üç ürün yüzeyi (platform)

| Yüzey | Ne zaman | Ne işe yarar |
| --- | --- | --- |
| **TellBoss Menu** | Şimdi · Standart | Statik/ucuz dijital menü + menü-only QR |
| **TellBoss Ops** | Şimdi · Plus / Premium | Sipariş, tahta, istek/şikayet kuyruğu, portal, vitrin |
| **TellBoss Guest** | Sonra | Misafir kimliği, ziyaret, damga/puan, ödül, bildirim |

Hepsi aynı Venue kaydına ve aynı misafir URL kabuğuna bağlıdır. Ayrı “statik siteyi dinamik yapan patron app’i” yoktur.

---

## 5. Paketler — her kademede ne sunulur?

Plan kimlikleri: `standart` | `plus` | `premium`.

### 5.1 Standart — ücretsiz (kanca)

**Amaç:** Menüyü dijitale çevirip QR ile göstermek. Operasyon (sipariş/oda talebi kuyruğu) kapalı.

**Herkese açık araç**
- Menü dijitalleştirici: PDF veya foto → metin/OCR → yapılandırılmış menü.
- Hiyerarşi zorunlu model: **Kategori → Alt kategori → Ürün kartı** (fiyat, açıklama, görsel).
- Önizleme: telefon çerçevesinde sticky kategori rayı, ürün kartları, detay bottom sheet.
- İndirme: işletme `.menu` paketini indirir, TellBoss’a mail atar.
- Canlı yayın: TellBoss kurar (self-serve panel yok). Önizlemeyi işletme görür.

**Kafe**
- Masa QR → yalnızca menü.
- Sipariş butonu yok / kapalı.

**Otel**
- Oda QR → restoran / spa / bar vb. menü-only.
- Oda istek kataloğu ve departman paneli yok.

**İstek / şikayet (her iki dikey)**
- Basit form → **işletme e-postası**.
- Departman kuyruğu yok.

**Altyapı modu:** CDN’de dondurulmuş `menu.json` + görseller. Misafir okur; API’ye yazma yok. Maliyet tabanı ≈ 0.

**CTA dili:** “Ücretsiz menü aracı” / “Ücretsiz menüye başla”.

---

### 5.2 Plus — ücretli seviye 1 (operasyon)

**Amaç:** Standart’taki her şey + gerçek operasyon. Kafe ve otelde Plus’ın birincil vaadi farklıdır.

**Ortak**
- Standart’taki menü + QR + mail isteği.
- Temel markalama.
- Kurulum ve canlı yayın birlikte (TellBoss + panel).
- Misafir hâlâ web/PWA; app indirme zorunlu değil.
- Tahsilat hâlâ işletmede.

**Kafe (Plus birincil)**
- **Masadan QR sipariş** veya **kasa/POS QR sipariş**.
- Her siparişte **publicOrderCode**.
- Durum makinesi: `alındı → hazırlanıyor → hazır → tamamlandı` (iptal ayrı).
- Personel **canlı tahta**: büyük yazı, tek dokunuş durum, sesli uyarı.
- Mutfak/kasa tablet tarayıcıda Operator Console kullanır.

**Otel (Plus birincil)**
- **Oda istek kataloğu:** housekeeping, teknik, amenity vb.
- İstek → **departman kuyruğu**.
- Durum: `açık → işlemde → çözüldü`.
- Departman paneli: ekip kendi kuyruğunu görür ve kapatır.
- Genel istek/şikayet aynı Request modülünden akar (mail-only’den yükseltilmiş).

**Altyapı modu:** Aynı Guest URL canlı API’ye bağlanır (tahta: SSE + poll; ADR-005). Operator Console açılır.

**CTA dili:** “Plus başvur”.

---

### 5.3 Premium — ücretli seviye 2 (portal + vitrin)

**Amaç:** Plus’taki her şey + misafir deneyimi ve marka katmanı.

**Otel (Premium birincil)**
- **Misafir portalı:** tek kabukta menü, istekler, oda servisi.
- **Oda servisi:** foto menü + sipariş kodu + tahta (Ordering modülü reuse).
- Plus’taki departman kuyruğu devam eder.

**Kafe (Premium birincil)**
- **Sold-out** ürün işaretleme.
- **Günün fırsatı** (tek vitrin veya tek indirim kuralı + zaman penceresi).
- **Garson çağır / hesap iste**.
- **Sezon / ikinci menü**.
- **Masa etiketleri / masa haritası**.
- **Tam markalı** misafir yüzeyi.
- **TR + EN** misafir metinleri.
- Öncelikli kurulum ve yayın desteği.

**Altyapı modu:** Aynı Guest + Operator; özellikler **feature flag** ile açılır (ayrı ürün yok).

**CTA dili:** “Premium başvur”.

---

## 6. Özellik matrisi (kaynak gerçek)

| Özellik | Standart | Plus | Premium |
| --- | --- | --- | --- |
| Menü dijitalleştirici | ✓ | ✓ | ✓ |
| Menü-only QR (masa/oda) | ✓ | ✓ | ✓ |
| İstek → işletme maili | ✓ | ✓ | ✓ |
| Canlı yayın (TellBoss kurar) | ✓ | ✓ | ✓ |
| Masadan/kasadan QR sipariş (kafe) | — | ✓ | ✓ |
| Sipariş kodu + canlı tahta | — | ✓ | ✓ |
| Oda istek kataloğu + departman (otel) | — | ✓ | ✓ |
| Misafir portalı + oda servisi | — | — | ✓ |
| Sold-out / günün fırsatı / garson | — | — | ✓ |
| Sezon menüsü + masa etiketleri | — | — | ✓ |
| Tam markalama + TR/EN | — | — | ✓ |
| Öncelikli kurulum | — | — | ✓ |

---

## 7. İstek / şikayet — net kural

TellBoss **öneri, istek ve şikayet aktarımını kapsar**; derinlik plana bağlıdır.

| Plan | Davranış |
| --- | --- |
| Standart | Form → işletme maili. Kalıcı operasyon kuyruğu yok (veya sadece log). |
| Plus / Premium | `ServiceRequest` + departman yönlendirme + durum makinesi. Otelde oda kataloğu birincil. |

Bu, eski şikâyet prototipinin ürünleşmiş hâlidir; ayrı bir “şikâyet ürünü” diye satılmaz — Ops’un parçasıdır.

---

## 8. Para akışı

| Akış | Kim → kim | Kanal |
| --- | --- | --- |
| Yemek / içecek / oda servisi | Misafir → işletme | Kasa veya odaya yazdır |
| TellBoss aboneliği | İşletme → TellBoss | Web (iyzico; Stripe alternatif) |
| App Store IAP | — | Kullanılmaz |

---

## 9. Kullanıcı yolculukları

### 9.1 Standart kurulum
1. İşletme `/menu-araci` ile PDF yükler, menüyü düzenler, önizler.
2. `.menu` indirir, TellBoss’a mail atar / başvuru formu.
3. TellBoss `venueSlug` açar, snapshot’ı CDN’e koyar, QR üretir.
4. Misafir QR tarar → Guest menü (salt okunur).
5. İsteğe bağlı: basit istek formu → işletme maili.

### 9.2 Plus kafe
1. Masa veya kasa QR’si sipariş modunda.
2. Misafir sepet → gönder → `publicOrderCode` görür.
3. Operator tahtaya düşer (WS); personel durum ilerletir.
4. Ödeme kasada.

### 9.3 Plus otel
1. Oda QR → istek kataloğu.
2. Misafir madde seçer / şikayet yazar → ilgili departman.
3. Personel kuyrukta `açık → işlemde → çözüldü` ilerletir.

### 9.4 Premium
- Otel: portal kabuğundan oda servisi siparişi (Order) + istekler (Request).
- Kafe: vitrin flag’leri (sold-out, fırsat, garson, sezon, etiket, i18n, marka).

### 9.5 Gelecek — sadakat
- Anonim GuestSession üzerine OTP ile GuestAccount.
- `order.completed` / `visit.*` olayları → damga/puan.
- Aynı PWA; isteğe native sarmalayıcı. Yeniden platform yazılmaz.

---

## 10. Mimari (koruyarak genişleyen)

### Değişmez kurallar
1. Misafir girişi her zaman **URL/PWA** (`/m/{venueSlug}` veya `{slug}.tellboss.app`). QR App Store’a gitmez.
2. Standart **yazmasız** (CDN snapshot); Plus/Premium aynı kabuk + API.
3. Bir Venue = bir slug; plan değişince flag açılır, ürün değişmez.
4. Misafir ödemesi yok; abonelik web’den.
5. Dikey `cafe` | `hotel` — çekirdek modüller ortak, etiket/katalog varsayılanları farklı.

### Mantıksal katmanlar
```
Marketing (statik, mevcut web) + /menu-araci
        ↓ lead / TellBoss kurulum
Edge/CDN — Standart menu snapshots + media
        ↓
Guest PWA — menü / sipariş / istek / portal (/sadakat)
        ↓ HTTPS (+ SSE tahta / poll fallback)
Platform API — tenants, catalog, orders, requests, flags, billing, auth, jobs
        ↓
Operator Console — tahta, kuyruk, vitrin, menü (web→PWA)
        ↓
PostgreSQL + Object storage (R2) + jobs/outbox (+ realtime sinyal)
```

### Kiracı modeli
- **Organization** — fatura / abonelik sahibi
- **Venue** — slug, vertical, plan, marka, saat dilimi
- **StaffUser** + roller (owner, kitchen, housekeeping, frontdesk, …)
- **GuestSession** — masa no / oda no bağlamı
- **GuestAccount** — e-posta OTP (Premium `loyalty`; sipariş zorunlu değil)

### Modüller
| Modül | Ana varlıklar | Plan |
| --- | --- | --- |
| Catalog | Category, Subcategory, Item, Media, MenuSnapshot | Hepsi |
| Ordering | Order, OrderLine, publicOrderCode, status | Plus+ |
| Requests | ServiceRequest, RequestCatalogItem, Department, events | Standart: mail · Plus+: kuyruk |
| Vitrine/Portal | Deal, CallWaiter, SeasonMenu, TableLabel, i18n, branding | Premium |
| Billing | Subscription, webhooks | Plus/Premium |
| Loyalty | Membership, Stamp/Points, Reward | Sonra |

### Feature flag örnekleri
Kaynak: `packages/domain` `FeatureFlag`.  
Standart: `menu`, `email_feedback`.  
Plus cafe: `ordering`, `kitchen_board`, `request_queue`.  
Plus hotel: `room_requests`, `request_queue`, `department_queue`.  
Premium cafe: `sold_out`, `deal`, `call_waiter`, `bill_request`, `season_menu`, `table_labels`, `full_branding`, `i18n`, `loyalty`.  
Premium hotel: `guest_portal`, `room_service`, `full_branding`, `i18n`, `loyalty`.  
(`loyalty` P15 / ADR-007 — Premium; OTP omurgası var; puan motoru sonra.)

---

## 11. Teknoloji stack (kilitli)

| Katman | Seçim |
| --- | --- |
| Dil | TypeScript uçtan uca |
| Marketing + menü aracı | Vite + React 19 (mevcut `web/` → `apps/marketing`) |
| Guest / Operator | Vite + React 19 + PWA |
| API | NestJS 11 |
| ORM / DB | Prisma + PostgreSQL |
| Realtime | SSE + ~12s poll (MVP); Socket.IO hedef — ADR-005 |
| Media + Standart yayın | Cloudflare R2 + CDN (`menu.json`) |
| Jobs / e-posta | BullMQ+Redis veya önce Resend |
| Abonelik | iyzico (TR) |
| API host | Railway / Fly / Render (tek servis) |
| Frontend host | Cloudflare Pages |
| Monorepo | pnpm workspaces |
| CI | GitHub Actions |

**Şimdi yok:** GraphQL, Kubernetes, mikroservis parçalama, zorunlu misafir native, App Store IAP.

### Hedef repo
```
apps/marketing   # mevcut web
apps/guest
apps/operator
apps/api         # yeni Nest domain
packages/domain
packages/menu-core
docs/TELLBOSS.md
docs/ARCHITECTURE.md
```
`backend/`, `mobile-app/` = dondurulmuş referans.

---

## 12. Yapım sırası (nasıl yapacağız)

| Faz | Çıktı | Paket kapısı |
| --- | --- | --- |
| 0 | Monorepo, Organization/Venue/Staff, plan→flags | — |
| 1 | Catalog + CDN snapshot + Guest menü + QR | Standart |
| 2 | Order + kod + Operator tahta + staff auth | Plus kafe |
| 3 | Request katalog + departman + istek→mail köprüsü | Plus otel / Standart mail |
| 4 | Portal, oda servisi, vitrin, i18n, marka | Premium |
| 5 | iyzico abonelik | Gelir |
| 6 | GuestAccount + sadakat olayları | TellBoss Guest |
| Sonra | Self-serve yayın (bilinçli ertelenmiş) | Ops yükü |

---

## 13. Geliştirilebilirlik

- Yeni yetenek = flag + UI kapısı (dikey çatlatma yok).
- Olaylar (`order.*`, `request.*`, `visit.*`) sadakat ve analitiğe bağlanır.
- CDN snapshot, API down iken menü fallback’i olabilir.
- İleride yeni dikey = yeni `vertical` + kopya; şema fork yok.
- Guest PWA → store sarmalayıcı ile “bağımsız sadakat app” görünümü verilebilir.

---

## 14. Marka ve pazarlama yüzeyi (mevcut, korunur)

- Tipografi: Sora (display) + Plus Jakarta Sans (body).
- Renk: ink `#12151A`, signal `#2563EB`, canvas mist.
- Üyelik yok; başvuru formları e-posta lead.
- Site sayfaları: Home, Fiyatlandırma, Demo (4 şerit: Standart, Plus kafe, Plus otel, Premium), Özellikler, Çözümler, Menü aracı, Kayıt/Giriş (başvuru), vb.
- Yayın sınırı metni her yerde tutarlı: canlıyı TellBoss kurar.

---

## 15. Başarı ölçütleri

1. Bir Venue = bir slug; plan yükseltince özellik açılır.
2. Standart menü API’siz çalışır.
3. Plus kafe: tarama → kod → tahtada görünür.
4. Plus otel: istek → doğru departman → durum güncellenir.
5. İstek/şikayet Standart’ta mail, Plus’ta kuyruk — çelişkisiz.
6. Sadakat eklenince Order/Request şeması kırılmaz.
7. Pazarlama sitesi ve menü aracı kesintisiz kalır.

---

## 16. Kararların gerekçesi (neden böyle?)

Bu bölüm, gelecekteki AI/insan kararlarının **hangi ilkelere bağlı** verildiğini sabitler.

### 16.1 Ürün / pazar
| Karar | Gerekçe |
| --- | --- |
| Sadece kafe + otel | Mesaj ve demo yeni oturdu; erken dikey genişleme satış ve destek yükünü dağıtır. |
| Ücretsiz Standart menü kancası | PDF→güzel menü düşük sürtünmeli giriş; ücretli Ops’a doğal yükseltme. |
| İki ücretli katman (Plus/Premium) | Tek “Premium her şey” belirsizdi; operasyon ile portal/vitrin ayrılmalı. |
| Plus’ta kafe=sipariş, otel=oda istek | Her dikeyin acil operasyon ağrısı farklı; aynı plan, farklı birincil vaat. |
| Misafir ödemesi yok | POS/PCI yükü yok; “tahsilat sizde” güven ve netlik; otelde odaya yazdır uyumu. |
| Üyelik / self-serve yayın yok (şimdi) | Tek kişilik kurulum kalitesi; erken self-serve destek patlatır. |
| Native misafir app yok | QR sürtünmesi; web yeterli; store kesintisi ve inceleme yok. |
| Sadakat en sonda | Önce Menu/Ops kanıtı; sadakat aynı olay bus’a oturur. |

### 16.2 Mimari / teknik
| Karar | Gerekçe |
| --- | --- |
| Venue OS + Menu/Ops/Guest | Tek platform, üç derinlik; “statik→dinamik app” karmaşası yok. |
| Aynı Guest URL, plan ile canlı mod | İşletme QR’sini değiştirmez; yükseltme yumuşak. |
| Standart = CDN snapshot | Ücretsiz katman API faturası üretmez. |
| Marketing koru, API yeşil alan | Canlı site ve menü aracı değerli; eski Complaint şeması Menu/Order’ı taşımaz. |
| Nest + Prisma + Postgres | Modül sınırları, ilişkisel kiracı modeli, ekip/TypeScript uyumu. |
| React/Vite PWA Guest & Operator | Tek FE yığını; tablet tahta native’siz. |
| R2 + Cloudflare | Ucuz medya + global menü CDN. |
| SSE + poll tahta | Mutfak/kuyruk güncelleme; Socket.IO sonra (ADR-005). |
| iyzico web abonelik | TR B2B; IAP %30 yok. |
| Feature flags | Premium = yeni repo değil, kapı açma. |
| mobile-app dondur | Erken prototip; Operator web önce. |

### 16.3 İstek/şikayet derinliği
| Karar | Gerekçe |
| --- | --- |
| Standart’ta yalnız mail | Ücretsiz katmanda operasyon maliyeti ve destek yok. |
| Plus’ta departman kuyruğu | Otelin asıl ağrısı; ücretli değeri görünür. |
| Şikayet = Request modülü | Ayrı ürün şişirmez; katalog + serbest metin aynı omurga. |

### 16.4 Portföy genişletmeme
Aynı ilkeller spa/residans/coworking’e uyar ama **satış kapsamı sabit**. Genişletme sinyali: 3–5 canlı Plus müşteri + tekrarlayan dış talep.

---

## 17. Öneri oyun kitabı (AI için)

Bir işletme veya özellik sorulduğunda şu sırayla karar ver:

### Adım A — Dikey
- Yiyecek-içecek masa/kasa → **cafe**
- Konaklama oda → **hotel**
- Diğer → “şimdilik resmi kapsam dışı; aynı ilkel sonra” de; paket uydurma.

### Adım B — İhtiyaç → plan
| İhtiyaç | Öneri |
| --- | --- |
| Sadece menüyü QR göstermek | **Standart** |
| Menü + basit geri bildirim maili | **Standart** |
| Masadan/kasadan sipariş + mutfak | **Plus** (cafe) |
| Oda istekleri / şikayet departmana | **Plus** (hotel) |
| Oda servisi + portal | **Premium** (hotel) |
| Sold-out, fırsat, garson, TR/EN, tam marka | **Premium** (cafe) |
| Sadakat / puan | “Sonra Guest; şimdi Menu/Ops kur” |
| Misafir kart ödemesi | Reddet / kapsam dışı; kasada tahsilat |
| Self-serve yayın paneli | “Bu sürümde TellBoss kurar” |
| Misafirin app indirmesi | Reddet; PWA/URL |

### Adım C — Teknik öneri üretirken
- Marketing/menü aracını silmeyi önerme.
- Her özellik için ayrı mikroservis önerme.
- Önce Faz 1 (Standart yayın) olmadan sadakat veya Premium vitrin önerme.
- Stack’i (Nest/React/Postgres/R2) keyfi değiştirme; değiştiriyorsan §16 gerekçesini çürüt.

### Adım D — Çelişki kontrolü
Önerin şunlarla çelişiyorsa yanlıştır:
- `productCopy.noPayment` / misafir gateway
- Self-serve yayın var demek
- Standart’ta sipariş veya oda kuyruğu vaadi
- Plus’ta portal/oda servisi veya full vitrin vaadi (bunlar Premium)
- Otel Plus’ı “sadece menü” diye anlatmak

---

## 18. Kısa sözlük

| Terim | Anlam |
| --- | --- |
| Venue | Tek işletme birimi (bir kafe veya bir otel lokasyonu) |
| slug | Misafir URL kimliği |
| Menu-only | Sipariş/talep kapalı; yalnız katalog |
| publicOrderCode | Misafirin gördüğü sipariş kodu |
| ServiceRequest | İstek/şikayet kaydı |
| MenuSnapshot | CDN’e yazılmış dondurulmuş menü JSON |
| Operator Console | Personel paneli / tahta |
| Guest PWA | Misafir web uygulaması |
| feature flag | Plan ile açılan yetenek anahtarı |

---

## 19. Tek paragraf özet

TellBoss, kafe ve otellere ücretsiz dijital kart menü (Standart), ardından hesapsız QR sipariş veya oda istek kuyruğu (Plus), ardından portal/oda servisi ve kafe vitrin-marka (Premium) sunan bir Venue OS’tur; misafir ödemez, işletme abone olur, misafir hep web URL kullanır, canlı yayını şimdilik TellBoss kurar. Mevcut React pazarlama sitesi ve menü aracı korunur; Nest/Postgres üzerinde yeni Guest+Operator+API platformu yeşil alan kurulur; istek/şikayet Standart’ta mail, Plus’ta departman kuyruğudur; sadakat aynı omurgada sonra gelir. Tüm öneriler bu merdiven, kapsam dışı listesi ve §16–17 ilkelerine bağlı kalmalıdır.

---

*Belge sürümü: kanon · ilişkililer: `docs/ARCHITECTURE.md`, `web/src/data/site.ts`*
