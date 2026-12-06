# TellBoss MVP — ajan ürün promptu

Bu belge ürün spesifikasyonudur. Çelişen “ekstra özellik” önerilerini reddet. Kapsam dışı iş yapma. Önce mevcut `tellboss` reposunu oku; üzerine migration ile genişlet.

---

## Ürün cümlesi

**TellBoss:** Küçük kafe ve oteller için hesapsız QR sipariş + misafir istek/şikayet sistemi.

Misafir tarar, sipariş veya isteğini iletir; işletme kendi kasasında / check-out’ta tahsil eder.  
TellBoss ödeme almaz, komisyon almaz, kart/gateway tutmaz.

---

## Sert kurallar (asla ihlal etme)

1. **Platform ödeme almaz.** Stripe / iyzico / cüzdan / PCI yok. Sadece operasyonel etiketler:
   - Kafe: `pay_at_counter` — personel “ödendi” işaretler
   - Otel: `charge_to_room` | `pay_on_delivery` — tahsilat otelin kendi süreci
2. **Misafir hesabı yok, app zorunluluğu yok.** Misafir yüzeyi mobil web / PWA.
3. **Kimlik:** varsayılan anonim. Telefon veya e-posta isteğe bağlı (zorunlu hesap asla).
4. **Sipariş QR = ikisi birden:**
   - Location token (masa veya oda) — tahmin edilemez; URL’de düz `table=5` yok
   - Her siparişte `publicOrderCode` + QR (counter / gel-al / oda teslim takibi)
5. **Basit tut.** Tam POS, stok muhasebesi, PMS entegrasyonu, teslimat ağı, sadakat CRM, spa slot, AI concierge, marketplace v1 dışı.
6. **Tek ürün omurgası**, feature flag / paket ile aç-kapa. Kafe ve otel için ayrı monorepo ürünü yazma.
7. **İkinci misafir native app yazma.**

---

## Hedef müşteri

- Kafe / pastane / çay bahçesi (1–2 şube)
- Butik otel / pansiyon / küçük otel (oda servisi opsiyonel)

---

## Paketler

### Kafe

**Free — Menü**
- Dijital menü + masa QR
- Menü-only (sipariş kapalı)
- Basit anonim şikayet/istek formu (basit kuyruk)
- Markalama sınırlı

**Paid — Sipariş & İstek**
- Free’deki her şey
- Masadan sipariş (hesapsız)
- Sipariş QR/kod + durum: `received → preparing → ready → completed`
- Canlı sipariş tahtası + ses uyarısı
- Sold-out tek dokunuş
- Günün fırsatı (tek vitrin veya tek %/tutar kuralı + zaman penceresi)
- Garson çağır / hesap iste
- Departman routing (şikayet/istek)
- Tam markalı misafir arayüzü (logo/renk)

### Otel

**Paket 1 — Oda İstekleri**
- Oda başına QR (oda token; oda numarası otomatik)
- İstek kataloğu (aç/kapa): housekeeping, teknik/bakım, amenity, resepsiyon kısayolları (geç check-out, taksi, uyandırma — az sayıda sabit tip)
- Housekeeping: şimdi / saat seç / bugün temizleme (DND)
- Departman paneli: `OPEN → IN_PROGRESS → RESOLVED` + uyarı
- Anonim + isteğe bağlı iletişim
- Şikayet/öneri formu
- Misafir durum takibi
- Tekrar spam koruması
- **Oda servisi YOK, sipariş QR YOK**
- Dil: TR + EN minimum

**Paket 2 — Misafir Portalı**
- Oda İstekleri’nin tümü
- Oda servisi: foto menü, varyasyon, not, sold-out, mutfak tahtası
- Sipariş QR/kod + durum: `received → ready → delivered`
- Tahsilat etiketi: `charge_to_room` | `pay_on_delivery`
- Günün fırsatı bandı
- Tam markalı portal
- Aynı menü motoru lobideki masa QR ile paylaşılabilir (kafe paketiyle ortak model)

---

## Repo gerçeği (keşif özeti — güncellemeden önce doğrula)

| Parça | Durum |
|-------|--------|
| `backend/` NestJS + Prisma + PostgreSQL | Var — auth JWT, complaints, departments |
| `backend/prisma/schema.prisma` | Canonical. `User`, `Hotel`, `Department`, `Complaint`, `ComplaintEvent`, `Attachment` |
| Kök `prisma/` | Kullanma — bozuk/çift |
| `mobile-app/` Expo | Staff şikayet prototipi (login + list/create/detail) |
| `web/` Vite React | Pazarlama sitesi — **ürün MVP dışı**; dondur / ayrı PR |

Public guest API, Location token, Order, Menu, feature flag **yok**. Bunları migration ile ekle.

---

## Kilitleyen mimari kararlar (tartışma kapalı)

Bu kararlar ürün keşfinden sonra sabitlendi. Ajan bunları yeniden açmasın.

| ID | Karar |
|----|--------|
| D1 | Misafir yüzeyi: yeni **`guest/`** Vite + React PWA |
| D2 | Personel paneli: yeni **`staff/`** Vite + React (tablet-first). `mobile-app` MVP süresince dondurulur |
| D3 | `Hotel` → `Venue`; `Complaint` → `Request` (migration ile; kırıcı drop yok; gerekirse kısa shim) |
| D4 | Gerçek zaman: MVP’de **polling 3–5 sn** (SSE/WS sonra) |
| D5 | Prisma tek kaynak: **`backend/prisma`** |
| D6 | Ödeme: yalnızca `paymentLabel` + staff “ödendi” — gateway asla |
| D7 | `web/` pazarlama MVP kapsamı dışı |
| D8 | Uygulama sırası: kafe menü-only → sipariş → istek → otel kataloğu → flags → marka/i18n |

---

## Ortak domain modeli (hedef)

```
Venue (cafe | hotel)
  packageFlags / plan
  branding { logoUrl?, primaryColor? }
→ Locations (table | room) { publicToken, label, active }
→ Departments { name, kind }
→ MenuCategories / MenuItems { price, photoUrl?, available, optionsJson? }
→ DailyDeal? { rule, windowStart, windowEnd }
→ Orders {
    locationId?,
    channel: table | counter | room_service,
    publicOrderCode,
    status,
    paymentLabel: pay_at_counter | charge_to_room | pay_on_delivery,
    paidAt?,          // staff “ödendi” — kart yok
    guestContact?,
    notes?,
    items[]
  }
→ Requests {          // Complaint evrimi
    locationId?,
    type,
    departmentId,
    status: OPEN | IN_PROGRESS | RESOLVED,
    anonymous,
    optionalContact?,
    payloadJson?
  }
→ Staff Users { role, venueId } — sadece panel JWT
```

**Evrim notu:** Mevcut `Complaint` / `Department` / `User` / `Status` omurgasını `Request` modeline map’le. Silmeden migration ile ilerle. `Hotel` → `Venue` (`type`, paket alanları ekle).

---

## Uygulama paketleri (monorepo içi)

```
backend/     NestJS API (genişlet)
guest/       Misafir PWA (yeni)
staff/       Personel / mutfak / departman paneli (yeni)
mobile-app/  Dondurulmuş legacy — MVP’de yeni özellik ekleme
web/         Pazarlama — MVP’de dokunma (ayrı iş)
```

---

## UX kalite çıtaları

- Misafir ekranı: profesyonel, markalı; checkout/ödeme sayfası gibi değil; menü/istek tek kompozisyon
- App store / kayıt duvarı yok
- Personel paneli: büyük yazı, tek dokunuş durum, sesli yeni kayıt uyarısı
- Kurulum hedefi: &lt; 1 gün; personel eğitimi &lt; 15 dk
- Mobil önce (guest); masaüstü/tablet panel (staff)

---

## Teknik yön

- Backend: NestJS + Prisma + PostgreSQL (`backend/`)
- Auth: **sadece personel/admin** (mevcut JWT pattern)
- Misafir API: public; `location.publicToken` / `order.publicOrderCode` ile yetki; **rate limit**
- QR: sunucuda token/kod üret; basılabilir PNG/SVG veya print sayfası
- Realtime: polling 3–5 sn (sipariş/istek tahtası)
- Test: kritik API akışları (sipariş oluştur, istek route, status)
- Identifier / kod dili: İngilizce domain. Kullanıcı özetleri: Türkçe

---

## Uygulama sırası (MVP)

Her adımda çalışır durumda bırak. Kapsam dışına kayma. Ödeme gateway’i “sonra ekleriz” diye bile ekleme.

1. **Domain + migration:** Venue, Location (token), Request (Complaint’ten), Order iskeleti, Venue paket alanları
2. **Public misafir:** QR → menü görüntüleme (menü-only; Free’de sipariş kapalı)
3. **Public sipariş:** masadan/odadan sipariş + `publicOrderCode`/QR + durum sayfası (ödeme yok)
4. **Staff:** canlı sipariş tahtası + sold-out + ses
5. **Public + staff:** istek/şikayet + departman routing (anonim + opsiyonel iletişim)
6. **Günün fırsatı** (tek kural)
7. **Otel istek kataloğu** + `charge_to_room` etiketi (Paket 1; oda servisi kapalı)
8. **Paket/feature flags:** Kafe Free/Paid, Otel İstekleri/Portal
9. **Markalama** (logo/renk) + TR/EN misafir metinleri
10. **README:** yerel çalıştırma + örnek QR akışı

Küçük PR’lar / anlamlı commit’ler. Branch: `cursor/<konu>-d5c4`.

---

## Kabul kriterleri (MVP done)

- [ ] Misafir hesap açmadan masa/oda QR ile sipariş veya istek gönderebiliyor
- [ ] Her siparişte görünen kod/QR var; durum güncelleniyor
- [ ] Personel panelinde sipariş ve istek doğru kuyruklara düşüyor
- [ ] Hiçbir ekranda kart ödemesi / “ödeme al” yok
- [ ] Kafe Free’de sipariş kapalı kalabiliyor; Paid’de açılıyor
- [ ] Otel Oda İstekleri’nde menü siparişi yok; Portal’da oda servisi var
- [ ] README: yerel çalıştırma + örnek QR akışı

---

## Red listesi (ajan bunları önermesin / eklemesin)

- Ödeme gateway, cüzdan, bahşiş kartı, split bill
- Misafir login / OTP zorunluluğu / native guest app
- PMS, kanal yöneticisi, muhasebe, stok ledger
- AI concierge, spa rezervasyon, marketplace
- Kafe ve otel için ayrı ürün codebase’i
- Pazarlama sitesini bu MVP PR’larına karıştırmak

---

## Çalışma talimatı (ajan)

1. Bu promptu ve `backend/prisma/schema.prisma`, `backend/src/**`, `mobile-app/src/**` dosyalarını oku.
2. Belirsizlikte bu belgeye göre çöz; yeni dikey ekleme.
3. Adım 1’den başla; her adımı ayrı anlamlı commit ile bırak.
4. Kullanıcıya Türkçe özetle.
5. Test yaz: sipariş oluştur, istek route, status geçişi.
6. “MVP done” kutularını işaretlemeden ekstra özellik açma.
