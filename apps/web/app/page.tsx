import type { HealthResponse, HotelResponse } from '@tellboss/contracts';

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
  const [health, demo] = await Promise.all([getHealth(), getDemoHotel()]);
  return (
    <main>
      <h1>Tellboss 2.0</h1>
      <p>Geliştirme ortamı</p>
      <p>API: {health ? 'Yanıt veriyor' : 'Ulaşılamıyor veya geçersiz yanıt'}</p>
      <p>PostgreSQL: Sağlık uç noktası bağlantıyı kontrol etmiyor.</p>
      <section aria-label="Yerel otel örneği">
        <h2>Üyelik kapsamlı örnek</h2>
        {'hotel' in demo ? (
          <p>Otel: {demo.hotel.name}</p>
        ) : (
          <p role="alert">{demo.error}</p>
        )}
      </section>
    </main>
  );
}
