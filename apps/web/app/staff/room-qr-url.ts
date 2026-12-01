import 'server-only';

export function guestRoomUrl(key: string): string | null {
  const origin = process.env.GUEST_WEB_ORIGIN ?? (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : '');
  try {
    const base = new URL(origin);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password ||
        base.pathname !== '/' || base.search || base.hash ||
        (process.env.NODE_ENV === 'production' && base.protocol !== 'https:')) return null;
    const url = new URL('/guest/room', base);
    url.hash = key;
    return url.href;
  } catch { return null; }
}
