# TellBoss menü dosyası (iç)

Kullanıcı arayüzünde “şifreli paket” denmez. İndirilen `.menu` dosyası teknik olarak mühürlüdür; kullanıcı açamaz, TellBoss açar.

İstemci public key: `web/src/lib/menuCryptoPublic.ts`  
Private key: `ops/tellboss-menu-private.pem` (gitignore)

## Açma

```bash
node ops/decrypt-menu.mjs path/to/tellboss-menu-....menu
```

Çıktı: `.decoded.json` (ürün + görseller).
