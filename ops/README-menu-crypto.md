# TellBoss `.menu` dosyası (iç)

Yeni indirmeler anahtar gerektirmeyen sürümlü **`tellboss-menu-package/v1`** taşıma paketidir:

```json
{
  "schema": "tellboss-menu-package/v1",
  "menu": {
    "schema": "tellboss-menu/v1",
    "...": "mevcut menü alanları"
  }
}
```

Örnek yalnızca paket yapısını gösterir; gerçek içeriğin tamamı mevcut menü şemasına göre doğrulanır. Dosya PDF, resim veya HTML sayfası değildir; teknik olarak okunabilir JSON'dur ve gizlilik/erişim kontrolü sağlamaz. Kendi başına çalışan QR menü değildir. Menü aracı önizleme, indirme ve mail eki iş akışını korur.

## Önizleme (yerel, yayınlamaz)

```bash
node ops/decrypt-menu.mjs path/to/tellboss-menu-....menu
```

Çıktı: `.decoded.json` (ürün + görseller). Komut adı geriye uyumluluk için korunmuştur. Yeni pakette private key gerekmez.

## Founder import

Yerel ortam değişkenleri yüklüyken ilgili işletmenin kimlikleriyle:

```bash
VENUE_ID=<venue-id> ORG_ID=<organization-id> MENU_JSON=./dosya.menu \
  pnpm --filter @tellboss/api import:menu
```

İçe aktarma mevcut doğrulama, normalizasyon, görsel politikası ve boyut sınırından geçer; yalnızca **taslak** oluşturur. Yayınlama mevcut yetkili yayın işlemi ile yapılır. Dosya içeriği yetki belgesi değildir.

## Eski dosyalar

`tellboss-menu-sealed/v1` (RSA-OAEP + AES-GCM) dosyalarının import ve önizlemesi korunmuştur. Yalnızca eski paketler için eşleşen mevcut özel anahtar gereklidir: `TELLBOSS_MENU_PRIVATE_KEY_PATH` veya gitignore kapsamındaki `ops/tellboss-menu-private.pem`. Anahtar yoksa `legacy_menu_private_key_required` hatası oluşur; eskiden hazırlanmış menü yeniden yeni formatta indirilebilir.
