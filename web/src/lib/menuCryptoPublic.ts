/** TellBoss menü paketi — yalnızca public key istemcide. Private key ops’ta. */
export const MENU_CRYPTO = {
  version: 1 as const,
  algorithm: 'RSA-OAEP+AES-GCM' as const,
  /** SPKI JWK — private karşılığı: ops/tellboss-menu-private.pem */
  publicKeyJwk: {
    kty: 'RSA',
    n: 'wX5h4T8dvVrFssWHGxntecEHUMf22yD8kgfFQKx_t4KovBSL_GciNVCYEDdYZ22OhJjWo_X0ToZ2Jx1D2lYie2Ldh8pQgLwUXj36WhPGO1riNDoSSiOa3-qfszSFFLaR1xhbEzbd8efnZEqINZMZw6kPr4f0PKGCdnA3o6nDQ023JaMpkV2lf0o1h9PDJgTofWcMm648Pe0IzPvggA_Crc6NdkpXW1fknSpxPuNjHxyp4IYGlBnGz-o298-q8k5z2UuSxpQM4hYtrbXMFAzH4errj-wakHHbhPR3eU0uMzrIj5xY_DyObxYXaSwXHoILe2-k6zVgefYVwcKQJmK1NQ',
    e: 'AQAB',
  } as JsonWebKey,
}

export type EncryptedMenuPackage = {
  schema: 'tellboss-menu-sealed/v1'
  v: number
  alg: string
  /** RSA-OAEP ile sarmalanmış AES anahtarı (base64) */
  ek: string
  /** AES-GCM IV (base64) */
  iv: string
  /** Şifreli menü JSON (base64) */
  ct: string
  meta: {
    venueName: string
    itemCount: number
    imageCount: number
    exportedAt: string
  }
}
