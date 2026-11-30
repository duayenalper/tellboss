# Oturumlar arası devir

En son çalışma durumu ve sıradaki iş [ROADMAP.md](../ROADMAP.md) üzerinde tutulur. Yeni oturum güncel dalın HEAD’ini alır, bu dosyadaki kaynak sırasını kullanarak bir önceki oturumun bıraktığı noktayı bulur.

1. ROADMAP’in üstündeki sıradaki adımı, satırın durumunu ve önkoşullarını oku.
2. Son uygulanan adımın commit’ini ve en son kapanış kararını karşılaştır. Commit ile durum uyuşmuyorsa gözlenen farkı uzlaştır.
3. İlgili paket ile sahip alan belgesindeki normal ve alternatif yolları oku. Karar değişmişse [DECISIONS](DECISIONS.md) üzerinden etkilenen görevleri bul.
4. Aktif engel için ihtiyaç duyulan girdi ROADMAP satırında, ertelenmiş ürün hatası varsa [teknik borç listesinde](TECHNICAL-DEBT.md) yer alır.

Devir mesajı şu bilgiyi taşır: görev kimliği, durum, teknik kontrol, commit, varsa engel ve bekleyen FINAL. Bir sonraki oturumun aynı durumu farklı dosyalarda güncellemesine gerek kalmaz.
