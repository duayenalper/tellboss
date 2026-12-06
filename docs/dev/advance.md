# Protokol: “sıradaki adıma geç”

Token-ekonomik ilerleme. Uzun yeniden mimari yazma.

## Her çağrıda

1. `docs/dev/STATE.md` oku.
2. Aktif `docs/acceptance/Pxx.md` oku.
3. Master plan ilgili Pxx bölümüne bak (`docs/architecture/MASTER-PLAN.md` §14).
4. **Yalnızca aktif paketin sıradaki somut işini** yap (küçük PR dilimi).
5. Acceptance’ı güncelle (checkbox / kanıt / NOTLAR).
6. `STATE.md` güncelle: durum, sıradaki somut adım, blokör.
7. Commit (+ push). Kullanıcıya **1–3 cümle**: ne yapıldı + şimdi neredeyiz + sıradaki adım adı.

## Paket kapısı

Acceptance’ta tüm zorunlu maddeler `GEÇ` ve blokör yoksa:

```
STATE.aktif = sonraki paket
STATE.durum = ready|in_progress
önceki = tamamlanan Pxx
```

Yeni `docs/acceptance/Pyy.md` yoksa şablondan oluştur, ilk somut adımı yaz.

## Yapma

- Birden fazla Pxx’i aynı turda bitirmeye çalışma (saha pilotları hariç plan dışı).
- Kapı geçmeden P01’e kod iskeleti döşemeye başlama — P00 GEÇ şartı.
- Master planı yeniden yazma; sapma varsa ADR ekle.

## Kullanıcı komut eşlemesi

| Komut | Anlam |
| --- | --- |
| sıradaki adıma geç / next / devam | Bu protokol |
| durum / status | `scripts/dev-status.sh` + STATE özeti |
| P00 kapısını kapat | Acceptance final + STATE |
