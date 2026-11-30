# Tellboss · Prompt hazırlama ve yürütme

Hazır başlangıç paketi [R0.Y1.A1](packets/R0.Y1.A1.md). Diğer adımları hazırlarken [güncel görev satırını](../ROADMAP.md), [repo kurallarını](../AGENTS.md) ve [ana planın](MASTER-PLAN.md) ilgili adımını kullan. Aşağıdaki köşeli alanlar yeni prompt üretilirken doldurulur.

Bir promptun değeri satır sayısından çok, kod yazan oturumun tekrar ürün kararı vermek zorunda kaldığı noktaları azaltmasıdır. Her prompt aşağıdaki alanları doldurur.

| Alan | Yazılacak içerik |
|---|---|
| Adres ve başlangıç | Repo, dal, roadmap/yol/adım, gerçek başlangıç referansı veya HEAD’i bulma talimatı. |
| Kullanıcı ve sonuç | İşlemi kim, hangi ekrandan başlatır? Sonunda kim neyi görür? |
| Kapsam | Yalnız ilgili G görevleri, değişebilecek modüller ve korunacak ortak sözleşme. |
| Karar yolları | Normal akış, tekrar, eşzamanlı değişiklik, erişim sınırı ve işleme özgü hata davranışı. |
| Bağımlılık | Hangi önceki çıktı kullanılacak? Eksikse ne yapılacak? |
| Kontrol ve teslim | FAST teknik kontrolü, FINAL’a ayrılan davranış, commit/durum kuralı ve kısa çıktı. |

### 9.1 Roadmap planlayıcısı için kopyalanabilir prompt

```text
Tellboss 2.0 planlama oturumusun. Türkçe çalış.
Repo duayenalper/tellboss, dal v2. Hedef roadmap [R…].
Bu master plandaki ilgili roadmap’i, güncel ROADMAP satırlarını ve son FINAL kararını oku.
Mevcut HEAD ve ilgili sözleşmelerle planı uzlaştır. Ürün koduna dokunma.
Roadmap’in bütün adımlarını bağımlılık sırasına koy. Her adım için tek FAST promptu hazırla.
Her prompta tam R.Y.A.G kimliklerini, kullanıcı sonucunu, normal ve istisna yollarını,
teknik kontrolü ve FINAL senaryosunu ekle. Ortak kuralları referansla.
Koşullu dalı yalnız açılma şartı gerçekleştiyse dahil et.
Önce uygulanabilir ilk adımı belirt. Roadmap için tek FINAL promptu üret.
```

### 9.2 Uygulayıcı için kopyalanabilir FAST promptu

```text
Tellboss 2.0 — FAST. Repo duayenalper/tellboss, dal v2.
Aktif adım [R.Y.A], başlangıç [referans], önkoşullar [kimlikler].
README, AGENTS, ROADMAP’in ilgili satırı ve [ilgili sözleşme] üzerinden doğrudan uygula.
Kullanıcı sonucu [tek cümle]. Görevler [G1], [G2], [G3].
Normal yol […]. Alternatif yollar […]. Korunacak veri/API davranışı […].
Yalnız etkilenen paketin gerekli tip/derleme ve değiştiyse şema kontrolünü çalıştır.
Fonksiyonel doğrulamayı [R…-FINAL / senaryo] için işaretle.
Bir commit ve ROADMAP’te bir durum satırı bırak. Bu adımın sonunda dur.
En fazla 5 satır: adım/durum, teknik kontrol, FINAL’a kalan davranış, commit, varsa engel.
```

### 9.3 Doldurulmuş örnek — R1.Y4.A1

```text
Tellboss 2.0 / R1 / Personel kuyruğu / R1.Y4.A1 — FAST
duayenalper/tellboss:v2 üzerinde güncel HEAD’i al. R1.Y3.A1 ile R1.Y1.A2 uygulanmış olmalı.
Görevli telefonda kendi departmanının bekleyen işini görüp tek dokunuşla üstlenir.
G1: Kuyrukta oda, kategori, durum ve geçen süreyi göster. Otel ve bölüm kapsamını sunucuda uygula.
G2: Sahiplenmeyi tek atomik veritabanı işlemiyle yap. Sahiplik olayını aynı işlemde yaz.
G3: İlk sahip aynı kişiyse tekrar dokunuşta güncel başarılı sonucu getir.
Başka biri işi aldıysa güncel sorumluyu göster. Yetkisiz kullanıcıya kayıt ayrıntısı açma.
Çözüm ekranı R1.Y4.A2 kapsamındadır. Bu adımda API ve web tip/derleme kontrolünü,
şema değiştiyse Prisma doğrulamasını çalıştır. Eşzamanlı iki görevlinin davranışı R1-FINAL’da sınanacak.
Adımı commit et, bir satır güncelle, en fazla beş satırla bitir.
```

### 9.4 FINAL ve düzeltme promptları

```text
Tellboss 2.0 — [R…]-FINAL. İncelenen commit ve ortamı kaydet.
Haritanın bu roadmap’e ait kapanış senaryolarını normal kullanıcı girişlerinden çalıştır.
Kritik eski akışları yeniden doğrula. Veri gerektiren akışlar için gerçek PostgreSQL ve
sentetik oteller kullan. Saha adımlarında gerçek cihaz/otel kanıtını ayrı işaretle.
Her sorunu R.Y.A.G kimliğine bağla, kapsam içindekini düzelt ve etkilenen akışları tekrar çalıştır.
Tek özet ver: sürüm, senaryoların sonucu, düzeltilenler, açıklar, teknik/saha/yayın durumu
ve sonraki roadmap için GEÇ / DÜZELT / DIŞ KANIT BEKLİYOR kararı.
```

```text
Tellboss düzeltme paketi. Bulgu [kimlik], sahibi [R.Y.A.G], etkilenen sürüm [commit].
Beklenen […], gözlenen […], etkilenen akışlar […].
Sorunu görevin asıl sahibi olan katmanda düzelt. Aynı hatayı yakalayan dar bir regresyon
kontrolü bırak, etkilenen FINAL senaryolarını tekrarla ve kapanış kaydına sonucu yaz.
```

**Kullanıcının kısa komutları.** Ayrıntılı prompt hazır olduğunda “Aktif adımı FAST uygula” yeterlidir. “Sıradaki adımın promptunu ver” yalnız o adımı getirir. “R2-FINAL’ı çalıştır” toplu doğrulama ve stabilizasyonu başlatır. Planlama için örneğin Astra, uygulama için Sol seçilebilir. Model adı veya akıl yürütme seviyesi kabul koşulu değildir.
