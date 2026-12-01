import type { HealthResponse, HotelResponse, ReadinessResponse } from '@tellboss/contracts';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function getHealth(): Promise<HealthResponse | null> {
  try {
    const baseUrl = process.env.API_URL ?? 'http://127.0.0.1:3001';
    const response = await fetch(new URL('/health', baseUrl), {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (
      typeof data === 'object' && data !== null &&
      'service' in data && data.service === 'api' &&
      'status' in data && data.status === 'ok'
    ) {
      return { service: data.service, status: data.status };
    }
    return null;
  } catch {
    return null;
  }
}

async function getDemoHotel(): Promise<{ hotel: HotelResponse } | { error: string }> {
  try {
    const baseUrl = process.env.API_URL ?? 'http://127.0.0.1:3001';
    const response = await fetch(new URL('/demo/hotels/demo-hotel-a', baseUrl), {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 401 || response.status === 403) {
      return { error: 'Örnek otel için erişim yetkisi yok.' };
    }
    if (!response.ok) return { error: 'Örnek otel verisi alınamadı.' };
    const data: unknown = await response.json();
    if (
      typeof data === 'object' && data !== null &&
      'id' in data && typeof data.id === 'string' &&
      'name' in data && typeof data.name === 'string'
    ) {
      return { hotel: { id: data.id, name: data.name } };
    }
    return { error: 'Örnek otel yanıtı geçersiz.' };
  } catch {
    return { error: 'Örnek otel verisi alınamadı.' };
  }
}

export default async function Home() {
  if (process.env.NODE_ENV === 'production') {
    let ready: ReadinessResponse | null = null;
    try {
      const result = await fetch(new URL('/ready', process.env.API_URL), { cache: 'no-store', signal: AbortSignal.timeout(3000) });
      if (result.ok) ready = await result.json() as ReadinessResponse;
    } catch { /* Dependency unavailable. */ }
    const sameRelease = ready?.release === (process.env.BUILT_RELEASE_SHA ?? process.env.RELEASE_SHA) && ready?.environment === process.env.APP_ENV;
    return <main className="demo-shell home-shell"><h1>Tellboss 2.0</h1><p><Link href="/commercial">Oteliniz için Tellboss · Demo ve teklif</Link></p>
      <p>Ortam: {process.env.APP_ENV}</p>
      <p>Sürüm: {process.env.BUILT_RELEASE_SHA ?? process.env.RELEASE_SHA}</p>
      <p>API ve PostgreSQL: {ready?.status === 'ready' && sameRelease ? 'Hazır' : 'Hazır değil veya sürüm uyuşmuyor'}</p>
      <p><Link href="/staff">Personel girişi ve otel seçimi</Link></p>
    </main>;
  }
  const [health, demo] = await Promise.all([getHealth(), getDemoHotel()]);
  return (
    <main className="demo-shell home-shell">
      <h1>Tellboss 2.0</h1><p><Link href="/commercial">Oteliniz için Tellboss · Demo ve teklif</Link></p>
      <p>Geliştirme ortamı</p>
      <p><Link href="/staff">Personel girişi ve otel seçimi</Link></p>
      <p>API: {health ? 'Yanıt veriyor' : 'Ulaşılamıyor veya geçersiz yanıt'}</p>
      <p>PostgreSQL: Sağlık uç noktası bağlantıyı kontrol etmiyor.</p>
      <section className="panel" aria-label="Yerel otel örneği">
        <h2>Üyelik kapsamlı örnek</h2>
        {'hotel' in demo ? (
          <p>Otel: {demo.hotel.name}</p>
        ) : (
          <p role="alert">{demo.error}</p>
        )}
      </section>
      {process.env.NODE_ENV === 'development' && (
        <section className="panel">
          <h2>Yerel ekran örnekleri</h2>
          <p className="muted">Sentetik ekran durumları; gerçek talep verisi oluşturulmaz.</p>
          <nav className="home-nav" aria-label="Örnek ekranlar">
            <Link href="/demo/guest">Misafir akışı <span>QR formu ve tek talep takibi</span></Link>
            <Link href="/demo/shift">Vardiya akışı <span>Kuyruk ve açık iş devri</span></Link>
          </nav>
        </section>
      )}
    </main>
  );
}
