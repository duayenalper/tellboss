import type { NextConfig } from 'next';

// A configured development LAN host is allowed explicitly, never a wildcard.
function developmentOrigin(): string[] {
  if (process.env.NODE_ENV !== 'development' || !process.env.GUEST_WEB_ORIGIN) return [];
  try {
    const url = new URL(process.env.GUEST_WEB_ORIGIN);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && !url.hostname.includes('*')
      ? [url.hostname] : [];
  } catch { return []; }
}

const nextConfig: NextConfig = {
  allowedDevOrigins: developmentOrigin(),
  agentRules: false,
  // Geliştirme örneklerinde dar ekrandaki ana eylemi örtmesin.
  devIndicators: false,
};

export default nextConfig;
