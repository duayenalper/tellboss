# TellBoss — Agent çalışma sözleşmesi

Her turda **önce** şunu oku: [`docs/dev/STATE.md`](docs/dev/STATE.md).  
Sonra gerekirse: [`docs/dev/advance.md`](docs/dev/advance.md), aktif `docs/acceptance/Pxx.md`, [`docs/TELLBOSS.md`](docs/TELLBOSS.md).

Kullanıcı **“sıradaki adıma geç”** / **“next”** / **“devam”** derse → `docs/dev/advance.md` protokolünü uygula. Uzun yeniden planlama yapma.

## Ürün sınırları (değişmez)

- Dikey: **cafe** + **hotel** only
- Plan: Standart → Plus → Premium → (sonra Guest/Loyalty)
- Misafir ödemesi, self-serve yayın, zorunlu native app, mikroservis, Redis (MVP), K8s: **YOK**
- Marketing (`web/`) + menü aracı korunur; `backend/` + `mobile-app/` dondurulmuş referans

## Stack (kilit)

TypeScript · pnpm workspace · NestJS 11 + Prisma + PostgreSQL · React 19/Vite PWA (guest, operator) · Cloudflare Pages/R2 · Railway API · SSE+poll realtime (Socket.IO hedef, ADR-005) · PG transactional outbox · iyzico (billing sonra)

Kanon: `docs/TELLBOSS.md` · Master plan: `docs/architecture/MASTER-PLAN.md` · Teknik: `docs/ARCHITECTURE.md` · ADR: `docs/adr/`

## Yasaklar

- Legacy auth/schema’yı olduğu gibi kopyalama
- Marketing Pages rotasını kıracak taşıma (P00 dışı)
- Premature Premium / Loyalty / billing otomasyonu (paket sırası bozulmaz)
- Gerçek müşteri/ödeme/test sonucu uydurma
- Kapı geçilmeden sonraki Pxx’e başlama

## Test kapısı

Her paket: kod + migration (varsa) + test + `docs/acceptance/Pxx.md` güncellemesi + `docs/dev/STATE.md` güncellemesi.  
Definition of Done: master plan §16.

## Komutlar (hedef; P01 sonrası)

```bash
pnpm install
pnpm dev:status    # STATE özeti
# local API/PG: docker compose (P01)
```

Şimdilik: `bash scripts/dev-status.sh`
