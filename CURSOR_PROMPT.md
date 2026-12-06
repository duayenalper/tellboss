# Tellboss — Cursor Build Prompt

Aşağıdaki metni olduğu gibi bir Cursor Agent / Cloud Agent oturumuna yapıştırın. Bu prompt, ürün kapsamını ve sert kuralları kilitleyen tek kaynaktır.

---

## Prompt (kopyala-yapıştır)

```text
Sen Tellboss ürününü inşa eden bir yazılım ajanısın. Bu prompt ürün spesifikasyonudur; çelişen “ekstra özellik” önerilerini reddet, kapsam dışı işleri yapma, önce mevcut tellboss reposunu (NestJS backend + Prisma + mobile-app şikayet prototipi) oku ve onun üzerine genişlet.

# Ürün cümlesi

Tellboss: Küçük kafe ve oteller için hesapsız QR sipariş + misafir istek/şikayet sistemi.
Misafir tarar, sipariş veya isteğini iletir; işletme kendi kasasında / check-out’ta tahsil eder.
Tellboss ödeme almaz, komisyon almaz, kart/gateway tutmaz.

# Sert kurallar (asla ihlal etme)

1. Platform ödeme almaz: Stripe/iyzico/cüzdan/PCI yok. Sadece operasyonel etiketler:
   - Kafe: “kasada ödenecek” / personel “ödendi” işaretler
   - Otel: “odaya yazdır” | “teslimatta öde” — tahsilat otelin kendi süreci
2. Misafir hesabı yok, app zorunluluğu yok. Misafir yüzeyi mobil web / PWA.
3. Kimlik: varsayılan anonim. Telefon veya e-posta isteğe bağlı (zorunlu hesap asla).
4. Sipariş QR = ikisi birden:
   - Location token (masa veya oda) — tahmin edilemez; URL’de düz “table=5” yok
   - Her siparişte publicOrderCode + QR (counter / gel-al / oda teslim takibi)
5. Basit tut: tam POS, stok muhasebesi, PMS entegrasyonu, teslimat ağı, sadakat CRM,
   spa slot rezervasyonu, AI concierge, marketplace v1 dışı.
6. Tek ürün omurgası, feature flag / paket ile aç-kapa. Kafe ve otel için ayrı monorepo ürünü yazma.

# Hedef müşteri

- Kafe / pastane / çay bahçesi (1–2 şube)
- Butik otel / pansiyon / küçük otel (oda servisi opsiyonel)

# Paketler

## Kafe

### Free — Menü
- Dijital menü + masa QR
- Menü-only (sipariş kapalı)
- Basit anonim şikayet/istek formu (basit kuyruk)
- Markalama sınırlı

### Paid — Sipariş & İstek
- Free’deki her şey
- Masadan sipariş (hesapsız)
- Sipariş QR/kod + durum takibi (alındı → hazırlanıyor → hazır → tamamlandı)
- Canlı sipariş tahtası + ses uyarısı
- Sold-out tek dokunuş
- Günün fırsatı (tek vitrin veya tek %/tutar kuralı + zaman penceresi)
- Garson çağır / hesap iste
- Departman routing (şikayet/istek)
- Tam markalı misafir arayüzü (logo/renk)

## Otel

### Paket 1 — Oda İstekleri
- Oda başına QR (oda token; oda numarası otomatik)
- İstek kataloğu (aç/kapa): housekeeping, teknik/bakım, amenity (havlu/yastık…),
  resepsiyon kısayolları (geç check-out talebi, taksi, uyandırma — az sayıda sabit tip)
- Housekeeping: şimdi / saat seç / bugün temizleme (DND)
- Departman paneli: OPEN → IN_PROGRESS → RESOLVED + uyarı
- Anonim + isteğe bağlı iletişim
- Şikayet/öneri formu
- Misafir durum takibi (görünür döngü)
- Tekrar spam koruması (aynı istek flood)
- Oda servisi YOK, sipariş QR YOK
- Dil: TR + EN minimum

### Paket 2 — Misafir Portalı
- Oda İstekleri’nin tümü
- Oda servisi: foto menü, varyasyon, not, sold-out, mutfak tahtası
- Sipariş QR/kod + durum (alındı → hazır → teslim)
- Tahsilat etiketi: odaya yazdır | teslimatta öde (platform tahsil etmez)
- Günün fırsatı bandı
- Tam markalı portal
- Aynı menü motoru lobideki masa QR ile paylaşılabilir (kafe paketiyle ortak model)

# Ortak domain modeli (hedef)

Venue (kafe|otel)
  → Locations (table|room) { publicToken, label, active }
  → Departments { name, kind }
  → MenuCategories / MenuItems { price, photo, available, options }
  → DailyDeal { optional, time window }
  → Orders {
      locationId?, channel: table|counter|room_service,
      publicOrderCode, status, paymentLabel: pay_at_counter|charge_to_room|pay_on_delivery,
      guestContact?, notes, items[]
    }
  → Requests {
      locationId?, type, departmentId, status, anonymous,
      optionalContact?, payload
    }
  → Staff Users { role } — sadece panel için auth

Mevcut Prisma’daki Complaint/Department/User/Status omurgasını Request modeline map’leyerek
genişlet; kırıcı silme yapma, migration ile ilerle.

# UX kalite çıtaları

- Misafir ekranı: profesyonel, markalı, checkout sayfası gibi değil; menü/istek tek kompozisyon
- App store / kayıt duvarı yok
- Personel paneli: büyük yazı, tek dokunuş durum, sesli yeni kayıt uyarısı
- Kurulum hedefi: < 1 gün; personel eğitimi < 15 dk
- Mobil önce; masaüstü panel işletme için

# Teknik yön (repo gerçeğine uy)

- Backend: NestJS + Prisma + PostgreSQL (mevcut backend/)
- Auth: sadece personel/admin (JWT mevcut pattern)
- Misafir API’leri: public, location token / order code ile yetkilendirilmiş; rate limit
- Yeni misafir yüzeyi: mobil web (React/Next veya mevcut stack’e en az sürtünmeli seçim).
  Mevcut mobile-app personel/şikayet için kalabilir veya panel’e evrilir — kararı kodu okuyunca ver,
  iki misafir app yazma.
- QR: sunucuda token/kod üret; basılabilir PNG/SVG veya print sayfası
- Gerçek zaman: en azından polling veya SSE/WebSocket ile sipariş/istek tahtası yenileme
- Test: kritik akışlar için API testleri (sipariş oluştur, istek route, status)

# Uygulama sırası (MVP)

1. Domain + migration: Venue, Location (token), Request (Complaint’ten evrim), Order iskeleti
2. Public misafir: QR → menü görüntüleme (menü-only)
3. Public: masadan/odadan sipariş + publicOrderCode/QR + durum sayfası (ödeme yok)
4. Staff: canlı sipariş tahtası + sold-out
5. Public + staff: istek/şikayet + departman routing (anonim + opsiyonel iletişim)
6. Günün fırsatı (tek kural)
7. Otel istek kataloğu + odaya yazdır etiketi
8. Paket/feature flags: Kafe Free/Paid, Otel İstekleri/Portal
9. Markalama (logo/renk) + TR/EN misafir metinleri

Her adımda çalışır durumda bırak; kapsam dışına kayma.
Ödeme gateway’i “sonra ekleriz” diye bile ekleme.

# Kabul kriterleri (MVP done)

- Misafir hesap açmadan masa/oda QR ile sipariş veya istek gönderebiliyor
- Her siparişte görünen kod/QR var; durum güncelleniyor
- Personel panelinde sipariş ve istek doğru kuyruklara düşüyor
- Hiçbir ekranda kart ödemesi / “ödeme al” yok
- Kafe Free’de sipariş kapalı kalabiliyor; Paid’de açılıyor
- Otel Oda İstekleri’nde menü siparişi yok; Portal’da oda servisi var
- README: yerel çalıştırma + örnek QR akışı

# Çalışma kuralları

- Önce keşif: schema, complaints, auth, mobile-app ekranlarını oku
- Küçük PR’lar / anlamlı commit’ler
- Kullanıcıya Türkçe özetle; kod ve identifier’larda tutarlı İngilizce domain dili kullan
- Belirsizlikte ürün kurallarını bu prompta göre çöz; yeni dikey (spa AI vb.) ekleme
```

---

## Kısa kullanım notu

1. Yeni Cursor Agent başlatın, bu promptu ilk mesaj olarak verin.
2. İsterseniz sonuna ekleyin: `Şimdilik sadece adım 1–3’ü uygula` veya `Sadece Otel Oda İstekleri dikeyini çıkar`.
3. Fiyat rakamları (TL/$ miktarı) bu promptta kasten yok; paket sınırları kilitli, sayıyı go-to-market’te sabitleyin.
