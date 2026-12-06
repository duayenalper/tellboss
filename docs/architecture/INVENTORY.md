# P00 — Gerçek kaynak envanteri

Tarih: 2026-12-06 · Branch: `cursor/platform-dev-core-d5c4` · Commit: (bu PR)

## Ortam

| Öğe | Bulgu |
| --- | --- |
| Node | **v22.23.5** (hedef plan: 24 LTS — sapma notu) |
| OS | Linux cloud agent |
| Git | repo `tellboss`, marketing branch geçmişi mevcut |

## Dizinler

| Yol | Rol | Karar |
| --- | --- | --- |
| `web/` | Marketing + `/menu-araci` Vite React 19 | **Koru** |
| `web/src/data/site.ts` | productCopy, plans, featureMatrix | Ürün dili kaynağı |
| `web/src/lib/menu*.ts` | parse/schema/seal/extract | → ileride `packages/menu-core` |
| `ops/` | decrypt `.menu`, README, keys | Koru; private key gitignore |
| `backend/` | Nest 11 şikâyet/departman/auth | **Dondur** — yeni API kopyalamaz |
| `mobile-app/` | Expo şikâyet UI | **Dondur** |
| `prisma/` (kök) | Eski/çift? | Envanter: backend/prisma asıl |
| `docs/TELLBOSS.md` | Ürün kanonu | Koru |
| `docs/ARCHITECTURE.md` | Teknik özet | Koru; master plan üstün |

## Marketing stack (web/package.json)

- react 19.3, vite 8.4, react-router 7.18, pdfjs, tesseract, framer-motion
- oxlint, typescript ~7
- Host: GitHub Pages `/tellboss/`

## .menu formatı

- Schema: `tellboss-menu/v1` (`MENU_SCHEMA`)
- Hiyerarşi: categories → sections (subcategory) → items
- currency TRY; price number|null (platformda minor int’e normalize P03)
- Seal: client public key + ops private decrypt

## Legacy API (backend)

- Modüller: auth, complaints, departments, prisma Hotel/Department/Complaint
- **Yeni platformda kullanılmayacak**; Request fikri yeniden modellenecek

## Plan matrisi (site.ts ile uyum)

Standart: menü, QR, mail istek. Plus: sipariş/tahta (cafe), oda istek/departman (hotel). Premium: portal/oda servisi (hotel), vitrin/i18n (cafe).

## Hosting / hesap (henüz)

| Servis | Durum |
| --- | --- |
| Cloudflare R2/Pages | Hesap/bütçe doğrulanmadı |
| Railway | Hesap/bütçe doğrulanmadı |
| Domain tellboss.app | DNS mülkiyeti doğrulanmadı |
| Resend | Yok |
| iyzico | Pilot sonrası |

## Marketing baseline

- Kaynak mevcut; Pages deploy marketing branch üzerinden.
- P00 smoke: `cd web && npm run build` (CI/local) — ayrı kanıt satırı acceptance’ta.

## Rollback noktası

Platform işi ayrı branch: `cursor/platform-dev-core-d5c4`. Marketing `cursor/tellboss-landing-d5c4` / `main` bozulmadan kalır.
