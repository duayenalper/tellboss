# G08 sonrası test hazırlığı (10 Aralık 2026)

**Yerel adım adım müşteri testine başlangıç: HAZIR.** Bu çalışma yeni müşteri testi turu değildir; teknik hazırlık doğrulamasıdır.

| Kontrol | Gözlenen sonuç |
| --- | --- |
| G08 / GitHub | `45ded59147dfc28c10c4d03682a27555bc24d47f` yerel/remote eşleşti; main `f2eec46a1430b773517be69d5f229f1abaf48ba7`, G08 8 commit ileride; yazma dry-run başarılı |
| Araçlar | Git 2.56.1, Node 24.22.3, npm 11.19.1, Corepack 0.36.0, pnpm 9.15.0, Docker 29.9.2, Compose v2.40.3, Python 3.12.14, curl 8.14.1, jq 1.7, OpenSSL 3.5.7, GCC 14.2.0, Make 4.4.1 |
| PostgreSQL | 16.16 sağlıklı, bağlantı kabul ediyor; istemci konteynerde; `tellboss_tellboss_pg` kalıcı volume |
| Prisma | 17 migration, güncel |
| Yedek | Yerel `pg_dump -Fc` alındı ve `pg_restore --list` doğrulandı; restore tatbikatı yapılmadı; arşiv depo dışında, kısıtlı izinle tutuluyor |
| API | 3000 live/ready 200, DB true |
| Marketing / Guest / Operator | 5173 / 5174 / 5175 HTTP 200 |
| Domain / Menu-core / API | 13/13 + 7/7 + 55/55 |
| API / Guest / Operator TypeScript | Geçti |
| Guest / Operator / Marketing build | Geçti |
| Offline snapshot | Geçti; manifest SHA-256 kontrolü eklendi |
| Yerel env | Development, localhost DB, frontend same-origin Vite proxy, console mail; .env dosyaları gitignore |
| Bulut portal | API 3000 için portal tanımlı; 5173/5174/5175 için ayrı HTTP portal tanımlı değil. Yerel servisler çalışıyor. |

## Mevcut sentetik pilotları (salt okunur) doğrulama

| Slug | Paket | Menü öğesi | Snapshot SHA-256 |
| --- | --- | ---: | --- |
| demo | Standart Cafe | 4 | GEÇ |
| pilot-sahil | Plus Cafe | 3 | GEÇ |
| pilot-otel | Plus Hotel | 3 | GEÇ |
| pilot-cafe-premium | Premium Cafe | 3 | GEÇ |
| pilot-otel-premium | Premium Hotel | 3 | GEÇ |

Standart demo fixture manifestinde `demo-fixture` yer tutucusu vardı. Gerçek SHA-256 değerine güncellendi ve offline kanıta bayt bazında eşleşme kontrolü eklendi. Menü içeriği, müşteri verisi, DB şeması, planlar ve üretim değiştirilmedi.

## Üretim öncesi ayrı kapı

- Gerçek işletme ve saha onayı R1–R5; yerel doğrulama bunu ikame etmez.
- `CORS_ORIGINS` yerelde tanımlı; API başlangıcı henüz exact allowlist uygulamıyor. Üretim alan adları belirlenip CORS kuralı uygulanıp doğrulanmalıdır.
- Mevcut staff/guest session cookie'leri HttpOnly, SameSite=Lax ve production'da Secure; gerçek domain topolojisinde cookie davranışı henüz doğrulanmadı.
- Gerçek Resend posta ve CDN/R2 erişimi, ödeme sağlayıcısı ve staging/production bağlantıları doğrulanmadı; gerçek kimlik bilgileri mevcut değil.
- PSQL host komutu yok; Docker içindeki PostgreSQL 16.16 istemcisi çalışıyor.
- GitHub-hosted CI bu geliştirme dalının push tetik listesinde değil; yerel teknik testler yeniden çalıştırıldı.
- Bulut konfigürasyonu ayrı yayımlanmış şablon olarak doğrulanmadı; mevcut çalışma alanı ve volume tekrar kullanılabilir.

## Yeni test turu

Her aşamada gerçek müşteri/işletme senaryosu, beklenen sonuç, gözlenen sonuç, ekran görüntüleri ve varsa açık eksiklikler kaydedilecek. Kullanıcının sonraki isteğiyle 01'den başlanacak; bu preflight sırasında yeni müşteri senaryosu başlatılmadı.

1. Standart QR menü (QR hedefi, fiyat, kategori, offline, hatalı bağlantı).
2. Marketing ve menü aracı (PDF, düzenleme, önizleme, paket).
3. Plus Cafe (sepet, sipariş, mutfak tahtası, durum).
4. Plus Hotel (oda talebi, departman, çözüm).
5. Premium Cafe (sold-out, kampanya, TR/EN, masa etiketi, servis).
6. Premium Hotel (portal, oda servisi, marka).
7. Geri bildirim (anonim/puanlı, işletme listesi).
8. Sadakat (yerel OTP, günlük damga, bağlı sipariş).
9. Abonelik ve plan sınırları (yalnız sentetik manuel kayıt).
