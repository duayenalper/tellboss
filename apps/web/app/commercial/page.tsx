import Link from 'next/link';
export default function CommercialPage(){
 return <main className="demo-shell home-shell"><h1>Tellboss · Otelinizde talep yönetimi</h1><p>Resepsiyon ve departmanları ayrı çalışan bağımsız oteller için.</p>
 <section className="panel"><h2>Misafir isteği kaybolmasın</h2><p>Misafir oda QR'ından havlu veya teknik arıza talebi açabilir; telefonla gelen isteği resepsiyon aynı iş kuyruğuna kaydeder. Görevli işi üstlenir, vardiya değişiminde açık işi devreder. Yönetici açık işleri, gecikmeleri ve departman dağılımını takip eder.</p></section>
 <section className="panel"><h2>Kurulum ve destek</h2><p>Oda ve departman tanımları, personel davetleri, QR kartları ve destek koşulları otelinizle birlikte belirlenir. Tek seferlik kurulum ve dönemsel hizmet bedeli teklifte ayrı gösterilir. Fiyat ve destek saatleri teklif üzerinde netleşir.</p><p>Demo ve teklif, ödeme veya hizmet etkinleştirme işlemi değildir.</p><Link className="action" href="/commercial/demo">Demo talep et</Link></section></main>;
}
