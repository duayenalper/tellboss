# MAC-01 — İlk MacBook/iPhone kabulü

Durum: ready / MacBook erişimi gerekli. Bulut M03-A/B yerel kabul tamam.
Runbook: [MAC-01](../mobile/MAC-01-RUNBOOK.md).
Native oturum: [sözleşme](../mobile/NATIVE-SESSION.md).

- [ ] MacBook/macOS, Xcode/SDK, Node 24/pnpm 9.15.0, frozen install.
- [ ] Debug Simulator build, yükleme ve offline shell açılışı; marka/safe area.
- [ ] Yetkili gerçek HTTPS staging, health/live/ready; ayrı DB ve snapshot.
- [ ] Native dar kapsamlı HTTPS transport (platform session; JS'e cookie/token yok); gerçek Xcode ve cihaz doğrulaması.
- [ ] Native personel login, /me, logout/iptal, reload ve bağlantı dönüşü; poll.
- [ ] Cafe Guest Safari QR → native Operator order → durum geçişleri.
- [ ] Hotel QR → native oda/department isteği ve oda servisi.
- [ ] Fiziksel Safari QR, klavye, viewport ve offline snapshot.
- [ ] Gerçek iPhone Debug signing/provisioning ve cihaz kabulü (yetkili hesapla).

Release/Archive, gerçek Apple tahsisi, APNs ve TestFlight bu aşamada tamamlanmış
değildir. MAC-01 geçilmeden M04 başlayamaz. Gerçek staging yoksa bağımsız
Simulator shell yapılır, staging/oturum kabulü açık tutulur.
