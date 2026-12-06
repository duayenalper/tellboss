# TellBoss şifreli menü paketi

İstemci yalnızca **public** anahtarı kullanır (`web/src/lib/menuCryptoPublic.ts`).

Private anahtar: `ops/tellboss-menu-private.pem` (gitignore). Yedek: agent artifacts içindeki kopya.

## Açma

```bash
node ops/decrypt-menu.mjs path/to/tellboss-menu-....tbmenu
```

Çıktı: aynı ada `.decoded.json` (içinde ürün + görseller).
