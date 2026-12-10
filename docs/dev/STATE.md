# TellBoss geliştirme durumu (HAFIZA)

| Alan | Değer |
| --- | --- |
| **Aktif paket** | MAC-01 |
| **Durum** | `ready` (M03-B bulut hazırlığı GEÇ; MacBook gerekli, native oturum ve gerçek staging açık) |
| **Branch** | `mobile-m03b-ios-handoff` |
| **Son güncelleme** | 2026-12-10 (Europe/Istanbul) |
| **Önceki tamamlanan** | M03-B ilk iOS teslim hazırlığı (bulut) |
| **Sonraki somut test** | MAC-01 — MacBook Xcode Debug Simulator shell; ardından native transport ve staging kabulü |

## Şimdi ne yapılıyor?

G01–G08 yerel ürün kabulü tamam: Cafe siparişi, Hotel hizmetleri, departman, sipariş kodu, geri bildirim, çift dilli içerik, marka ve genel regresyon. Bkz. `docs/acceptance/G01.md`–`docs/acceptance/G08.md`.

Anahtarsız `.menu` taşıma paketi geçişi tamamlandı: [P03 kabul](../acceptance/P03.md). Gerçek tarayıcıdan indirilen yeni dosya özel anahtarsız taslağa aktarılıp yetkili yayın ve gerçek mutfak siparişi ile doğrulandı. Eski şifreli paket uyumluluğu korundu; 84 otomatik test ve tam ürün regresyonu GEÇ.

Bağımsız stabilite turu: [149/149 senaryo + 48/48 CTA ve 89 otomatik test](../acceptance/STABILITY-2026-12-10.md). Founder işletme kodu doğrulaması eklendi; anahtarsız paket uçtan uca yeniden geçti.

## Aktif mobil yol haritası

[iOS öncelikli plan ve MacBook kapısı](../mobile/IOS-ROADMAP.md). [M01 kabul](../acceptance/M01.md). M01-A/B yerel GEÇ (101 teknik test, 14/14 gerçek tarayıcı); M01-C yerel staging/restore tatbikatı GEÇ, gerçek HTTPS staging erişimi bekliyor. [M02-A](../acceptance/M02.md) 64/64 Chromium/WebKit responsive, 101 teknik test GEÇ. M02-B bağlantı/QR: 16/16 Chromium/WebKit işlevsel senaryo, 101 teknik test, Chromium tam offline ve WebKit origin kaybı GEÇ. WebKit tam ağ emülasyonu hatası not edildi; fiziksel Safari açık. [M03-A](../acceptance/M03.md): Capacitor 9.1.1 yalnız Operator, resmi SPM iOS iskeleti ve Linux sync, 36/36 Chromium/WebKit web senaryosu, 101 teknik test GEÇ. M03-B bulut hazırlığı GEÇ: HTTPS guard 11/11, native shell 4/4, Operator web 36/36, teknik 101/101. [MacBook runbook](../mobile/MAC-01-RUNBOOK.md) ve [native oturum kararı](../mobile/NATIVE-SESSION.md). Sıradaki MAC-01 MacBook Debug derleme; native login/transport, gerçek HTTPS staging ve fiziksel Safari açık.

## Önceki ürün kabulü ve açık saha kapıları

1. G08 sonrası teknik hazırlık tamamlandı: [PREFLIGHT](../acceptance/PREFLIGHT.md).
2. Yeni test turu 01 — [Standart QR menü](../acceptance/ROUND2-01.md) 19/19 GEÇ; 34 ekran görüntüsü. 02 — [Marketing ve menü oluşturma aracı](../acceptance/ROUND2-02.md) 25/25 grup, 48/48 CTA alt senaryo, 232 ekran. 03 — [Plus Cafe](../acceptance/ROUND2-03.md) 21/21 GEÇ, 67 ekran. 04 — [Plus Hotel](../acceptance/ROUND2-04.md) 15/15 GEÇ, 71 ekran. 05 — [Premium Cafe](../acceptance/ROUND2-05.md) 16/16 GEÇ, 61 ekran. 06 — [Premium Hotel](../acceptance/ROUND2-06.md) 14/14 GEÇ, 57 ekran. 07 — [Geri bildirim](../acceptance/ROUND2-07.md) 11/11 GEÇ, 58 ekran. 08 — [Sadakat](../acceptance/ROUND2-08.md) 14/14 GEÇ, 61 ekran. 09 — [Abonelik ve Ödeme Yönetimi](../acceptance/ROUND2-09.md) 14/14 GEÇ, 72 ekran. **Yeni test turu 9/9 tamam: 149/149 grup, 48/48 ek CTA, 713 ekran.** Son ürün regresyonu `product_regression_ok`.
3. R1–R5 işletme/saha insan onayları; gerçek posta/CDN, üretim cookie domain/SameSite ve yayın koşullarını ayrı doğrula.
4. İzinsiz üretim deployment yapma. Mevcut yerel testler `scripts/prove-product-regression.sh --local-demo` ile tekrar çalıştırılabilir.

## Yeni MacBook Codex oturumu

[Devam promptu ve teslim talimatları](../mobile/CODEX-MAC-HANDOFF.md). Güncel kümülatif teslim dalı: `mobile-m03b-ios-handoff`. İlk somut iş MAC-01 bölüm 1 (gerçek Debug Simulator derleme).

## Kısa komut

**sıradaki adıma geç** → `docs/dev/advance.md`
