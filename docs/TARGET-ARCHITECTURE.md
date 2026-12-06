# TellBoss — Hedef mimari (yeşil alan)

Mevcut repo / stack varsayılmaz. Bu belge: sunduğumuz her şeyi ve ilerideki misafir sadakat ürününü taşıyacak platformun nasıl kurulması gerektiği.

## Tek şey

**TellBoss Platform** — çok kiracılı (multi-tenant) bir **Venue OS**.

Üzerinde üç ürün yüzeyi büyür:

| Ürün yüzeyi | Ne zaman | Ne işe yarar |
| --- | --- | --- |
| **TellBoss Menu** | Şimdi · Standart | Statik / ucuz dijital menü + menü-only QR |
| **TellBoss Ops** | Şimdi · Plus / Premium | Sipariş, tahta, oda istekleri, portal, vitrin |
| **TellBoss Guest** | Sonra · sadakat | Misafir kimliği, ziyaret, puan/damga, bildirim, elde tutma |

Aynı çekirdek; farklı plan ve kimlik derinliği. Ayrı “statik→dinamik app” yok.

## Değişmez kurallar

1. **Misafir girişi her zaman web URL** (`https://…/m/{venue}` veya `{venue}.tellboss.app`). QR app store’a gitmez.
2. **Ücretsiz katman yazmasızdır** — CDN’de menü paketi; API’ye bağımlı değil → maliyet ~0.
3. **Ücretli katman aynı URL’yi canlı moda alır** — UI aynı, özellikler plan + runtime ile açılır.
4. **Misafir ödemesi TellBoss’ta yok** (şimdilik) — tahsilat kasada / odaya yazdır.
5. **TellBoss geliri** = işletme aboneliği (web checkout).
6. **Sadakat sonradan eklenir** — anonim QR oturumu → isteğe bağlı misafir hesabı; çekirdek şemayı bozmaz.

## Mantıksal katmanlar

```
┌─────────────────────────────────────────────────────────┐
│  Edge / CDN                                              │
│  pazarlama sitesi · Standart menu paketleri · görseller  │
└─────────────────────────────────────────────────────────┘
              │ slug çözümleme
┌─────────────────────────────────────────────────────────┐
│  Guest App (PWA)                                         │
│  menü · sipariş · istek · portal · (sonra) sadakat       │
│  anonim oturum → opsiyonel misafir kimliği               │
└─────────────────────────────────────────────────────────┘
              │
┌─────────────────────────────────────────────────────────┐
│  Platform API                                            │
│  tenants · catalog · orders · requests · features        │
│  billing (işletme) · identity (staff + guest)            │
│  realtime (tahta / kuyruk)                               │
└─────────────────────────────────────────────────────────┘
              │
┌─────────────────────────────────────────────────────────┐
│  Operator Console (web → PWA → isteğe native)            │
│  mutfak tahtası · departman · vitrin · menü yayın        │
└─────────────────────────────────────────────────────────┘
              │
┌─────────────────────────────────────────────────────────┐
│  Data                                                    │
│  Postgres (kaynak gerçek) · object storage · queue/bus   │
└─────────────────────────────────────────────────────────┘
```

## Kiracı modeli

- **Organization** — fatura / abonelik sahibi (kafe zinciri veya tek otel).
- **Venue** — operasyon birimi (`slug`, dikey: `cafe` | `hotel`, `plan`, saat dilimi, marka).
- **StaffUser** — roller: owner, manager, kitchen, housekeeping, frontdesk, …
- **GuestSession** — QR’dan gelen anonim oturum (masa no / oda no bağlamı).
- **GuestAccount** (sonra) — telefon/e-posta ile bağlanan sadakat kimliği; birçok Venue’de geçerli olabilir.

Plan bayrakları Venue’de: `menu_only`, `ordering`, `kitchen_board`, `room_requests`, `guest_portal`, `room_service`, `vitrine`, `i18n`, `loyalty`.

## Alan modelleri (şimdi → sonra)

**Catalog (Menu)**  
Category → Subcategory → Item (fiyat, görsel, sold-out, alerjen, dil).  
Standart yayın: bu ağacın dondurulmuş **Menu Snapshot**’ı CDN’e yazılır.

**Ordering (Plus kafe / Premium oda servisi)**  
Order + satırlar + `publicOrderCode` + durum makinesi  
`received → preparing → ready → completed` (iptal ayrı).  
Realtime ile Operator tahtasına düşer.

**Requests (Plus otel)**  
ServiceRequest + katalog (housekeeping, teknik, amenity) + Department + durum  
`open → in_progress → resolved`.

**Vitrine / Portal (Premium)**  
Günün fırsatı, garson/hesap çağrısı, sezon menü, masa etiketleri, markalı kabuk, TR/EN.

**Loyalty (gelecek · TellBoss Guest)**  
GuestAccount, Membership (org veya venue kapsamı), Visit, Stamp/Points, Reward, Redemption.  
Sipariş/istek olayları Visit’e bağlanır; PWA bildirim + sonra store app.

## Yayın ve “statik / canlı”

| Mod | Ne yayılır | Kim yazar |
| --- | --- | --- |
| Standart | `menu.json` + asset’ler → CDN | TellBoss kurulum (self-serve sonra) |
| Plus/Premium | Aynı Guest App; API + websocket | Operator Console + Platform API |

Slug her zaman aynı. CDN’deki snapshot, canlı modda “son bilinen menü” fallback’i de olabilir (API down olsa menü okunur).

## Gerçek zamanlı

Operator tahtası ve departman kuyruğu için **pubsub / websocket** (SSE de olur).  
Misafir tarafı çoğunlukla request/response; durum ekranı abone olabilir.

## Kimlik

| Aktör | Şimdi | Sonra |
| --- | --- | --- |
| Staff | E-posta + sihirli link / parola | + SSO isteğe |
| Misafir | Anonim session + masa/oda bağlamı | OTP ile GuestAccount |
| Platform admin | TellBoss iç ops | — |

## Ödeme

- **İşletme → TellBoss:** abonelik (iyzico veya Stripe) · web.  
- **Misafir → işletme:** TellBoss dışı.  
- **Sadakat:** puan/damga; nakit/kart yine işletmede (ileride isteğe entegre POS — ayrı karar).

## Teknoloji seçimi (yetenek, marka değil)

Zorunlu yetenekler:

1. Global CDN + statik hosting (Menu Standart).  
2. Postgres + güçlü şema / migration.  
3. Yatay API (HTTP) + realtime kanal.  
4. Object storage (menü görselleri).  
5. Arka plan işleri (e-posta, snapshot publish, billing webhook).  
6. PWA (Guest + Operator); native isteğe bağlı sarmalayıcı.

Somut adaylar (değiştirilebilir): Cloudflare Pages/R2 + API (Workers veya Node) + Postgres (Neon/Supabase) + bir realtime katmanı. Önemli olan sınırlar ve domain; framework ikincil.

## Gelişim yolu

1. **Platform iskeleti** — Organization, Venue, plan flags, slug routing.  
2. **Menu** — catalog + CDN snapshot + Guest menü UI.  
3. **Ops kafe** — Order + code + board.  
4. **Ops otel** — ServiceRequest + departments.  
5. **Premium** — portal, room service, vitrine, i18n.  
6. **Billing** — abonelik checkout.  
7. **Guest identity** — OTP, profil.  
8. **Loyalty** — stamp/points, rewards → bağımsız TellBoss Guest uygulaması (PWA→store).

Adım 7–8, 1–5’teki olay bus’una (order.completed, visit.opened) oturur; yeniden yazım gerekmez.

## Neyi bilerek yapmıyoruz (şimdi)

- Misafir için zorunlu app indirme  
- Misafir kart tahsilatı  
- Self-serve yayın (söz verilene kadar)  
- Zincir sadakat marketi (Guest olgunlaşınca)  
- “Her işletmeye ayrı backend”

## Başarı ölçütü

Bir Venue için: tek slug, tek Guest kabuğu, plan yükseltince özellik açılması; Standart’ta API faturası ≈ 0; Plus’ta sipariş/istek kaybı yok; ileride aynı Guest kabuğuna giriş yapınca sadakat görünür.
