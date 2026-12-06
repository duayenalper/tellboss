# ADR-004 — Staff auth

- **Durum:** Accepted · 2026-12-06
- **Karar:** Davetli personel; Argon2id; sunucu taraflı opaque session cookie (HttpOnly/Secure/SameSite). Kamuya açık kayıt yok. Misafir hesabı yok (MVP).
- **Gerekçe:** Basit iptal, rol, CSRF/CORS kontrolü.
- **Sonuç:** Admin MFA production kapısı; QR kimlik değildir.
