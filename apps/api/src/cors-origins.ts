const LOCAL_ORIGINS = ['127.0.0.1', 'localhost'].flatMap(host =>
  [5173, 5174, 5175].map(port => `http://${host}:${port}`),
)

/**
 * Browser origins are deployment configuration, never a replacement for
 * session, role or venue checks. No automatic reflection or wildcard.
 */
export function resolveCorsOrigins(value: string | undefined, production: boolean): string[] {
  if (!value?.trim()) {
    if (production) throw new Error('CORS_ORIGINS_required')
    return [...LOCAL_ORIGINS]
  }

  const origins = value.split(',').map(entry => {
    const text = entry.trim()
    let url: URL
    try {
      url = new URL(text)
    } catch {
      throw new Error('CORS_ORIGINS_invalid')
    }

    const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
    const protocolAllowed = url.protocol === 'https:' ||
      (!production && url.protocol === 'http:' && loopback)
    // An origin is a scheme + host + optional port, not a URL path.
    if (!protocolAllowed || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash ||
        (text !== url.origin && text !== `${url.origin}/`)) {
      throw new Error('CORS_ORIGINS_invalid')
    }
    return url.origin
  })
  return [...new Set(origins)]
}
