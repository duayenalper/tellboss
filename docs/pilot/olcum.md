# Pilot ölçüm kartı · R3.Y3.A1

Gerçek başlangıç ölçümü henüz yok; otel teyidi bekliyor. İlk vardiyadan önce [kurulum kartındaki](kurulum.md) oda kapsamını ve zaman dilimini doğrula.

| Başlangıç alanı | Kayıt |
|---|---|
| Gözlem başlangıcı/bitişi (otel saati ve UTC farkı) | Otel teyidi bekliyor |
| Kat ve oda kapsamı | Otel teyidi bekliyor |
| Vardiya(lar) ve gözlemci | Otel teyidi bekliyor |
| Önceki kanal, kayıt kaynağı, örnek adedi | Otel teyidi bekliyor |
| Başlangıç ilk üstlenme / çözüm / yeniden açılma / devir | Ölçülmedi |
| Karşılaştırabilirlik ve başarı hedefi | Otel teyidi bekliyor |

Geçmiş veri sağlanmazsa önce-sonra süre, hedefte çözüm, yeniden açılma ve devir iyileşmesi ölçülemez; yalnız pilot döneminin gerçekleşen verisi raporlanabilir. Sayısal hizmet hedefi, örneklem yeterliliği ve ticari etki varsayılmaz.

## Hesap ve kapsam

Yönetici /staff/manager/pilot ekranında oda kodu listesi, kat etiketi, vardiya etiketi, kanal ve ISO 8601 başlangıç/bitiş (zaman farkı dahil) verir. Vardiya bir açık zaman aralığıdır; tekrar eden vardiyalar ayrı raporlanır. Bitiş dahil değildir. Kat etiketi gözlemcinin seçtiği oda listesine dayanır; yanlış/eksik oda ayrı uyarıdır. Otel kapsamı sunucuda doğrulanır.

| Gösterge | Tanım ve payda |
|---|---|
| Uygun talep | Seçili odalar/kanalda dönem içinde açılan benzersiz Request; örnek sayısı |
| İlk üstlenme ortancası | İlk üstlenmesi olan kohorttaki sürelerin ortancası, n=üstlenilen; eksik ilk üstlenmeler ayrıca |
| Hedefte çözüm | Değerlendirme anında çözülmüş/kapalı ve sabit çözüm hedefi bulunan kohortta ortak R2 süre hesabıyla hedef içinde olan / hedefi olan çözülen; payda 0 ise ölçülemez |
| Yeniden açılma | Dönemde açılmış kohortun dönem içinde DISPUTED olayı olan benzersiz talep / uygun talep |
| Vardiyada devredilen açık işler | Dönemde REASSIGNED olayı olan benzersiz iş, önceki dönemden gelenler dahil; olay sahiplik devridir |
| Sahipsiz açık | Kohortta değerlendirme anında AÇIK/İŞLEMDE/BEKLEMEDE ve sorumlu null; eksik hedef ve ilk üstlenme ayrı |

Rapor açılış kohortunun **değerlendirme anındaki** durumunu gösterir, dönem sonunda geçmiş durumun yeniden inşası değildir. İlk üstlenme ve çözüm süreleri R2 ortak hesap ve sabit politikadan gelir. Değerlendirme zamanı raporda bulunur. Dönem sona ererken aynı zaman damgasıyla kayıt al, karşılaştırılacak raporları güvenli alanda sakla.

## Saha gözlem satırı

| Vardiya / dönem | Oda kapsamı | QR talep sayısı | Resepsiyon tekrar giriş adedi / gözlenen QR talepleri | Eksik kayıt | Açıklama |
|---|---|---|---|---|---|
| Otel teyidi bekliyor | — | — | — | — | — |

Aynı olayın QR ve resepsiyon kayıtları olup olmadığını yetkili gözlemci oda, kategori, zaman ve talep kimlikleriyle uzlaştırır; sırf aynı oda/kategori olması mükerrer kabul edilmez. Kayıt kimlikleri özel alanda tutulur; burada kişisel veri veya gerçek bağlantı yoktur.

### Vardiya sonu değerlendirme

| Vardiya / tarih-saat | Kullanım ve aksaklık (anonim özet) | Çift giriş nedeni / düzeltme | Bulgu türü, görev kimliği, sorumlu rolü | Otel sorumlusu değerlendirmesi / tekrar gözlem | Özel kanıt ref. |
|---|---|---|---|---|---|
| Otel teyidi bekliyor | — | — | — | — | — |

Vardiya sırasında gözlem ve sayımı kaydet; bitişte otel sorumlusuyla doğrula. R3.Y3.A2 değerlendirmesinde her bulguya teknik, yapılandırma veya benimseme türü ata; ikinci otele taşınacak kurulum adımlarını ve değişmesi gerekenleri ayır. Yönetici kararı ve gerekçesini R3-FINAL PİLOT-ÇIKIŞ bölümüne aktar.
