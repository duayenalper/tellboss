import type { HealthResponse } from '@tellboss/contracts';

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

export default async function Home() {
  const health = await getHealth();
  return (
    <main>
      <h1>Tellboss 2.0</h1>
      <p>Geliştirme ortamı</p>
      <p>API: {health ? 'Yanıt veriyor' : 'Ulaşılamıyor veya geçersiz yanıt'}</p>
      <p>PostgreSQL: Bu ekranda bağlantı kontrolü yapılmıyor.</p>
    </main>
  );
}
