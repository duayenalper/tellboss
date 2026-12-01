export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ service: 'web', environment: process.env.APP_ENV ?? 'development', release: process.env.BUILT_RELEASE_SHA ?? process.env.RELEASE_SHA ?? 'local' }, { headers: { 'Cache-Control': 'no-store' } });
}
