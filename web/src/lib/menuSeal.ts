import { MENU_CRYPTO, type EncryptedMenuPackage } from './menuCryptoPublic'
import type { TellBossMenuFile } from './menuSchema'

function b64(bytes: ArrayBuffer | Uint8Array) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let s = ''
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i])
  return btoa(s)
}

async function importPublicKey() {
  return crypto.subtle.importKey(
    'jwk',
    MENU_CRYPTO.publicKeyJwk,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt'],
  )
}

/** Menü JSON’unu yalnızca TellBoss’un açabileceği pakete çevirir. */
export async function sealMenuFile(menu: TellBossMenuFile): Promise<EncryptedMenuPackage> {
  const plaintext = new TextEncoder().encode(JSON.stringify(menu))
  const aesKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plaintext)
  const rawAes = await crypto.subtle.exportKey('raw', aesKey)
  const pub = await importPublicKey()
  const ek = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, rawAes)

  const imageCount = menu.categories.reduce(
    (n, c) => n + c.items.filter((i) => Boolean(i.imageDataUrl)).length,
    0,
  )
  const itemCount = menu.categories.reduce((n, c) => n + c.items.length, 0)

  return {
    schema: 'tellboss-menu-sealed/v1',
    v: MENU_CRYPTO.version,
    alg: MENU_CRYPTO.algorithm,
    ek: b64(ek),
    iv: b64(iv),
    ct: b64(ct),
    meta: {
      venueName: menu.venueName,
      itemCount,
      imageCount,
      exportedAt: menu.exportedAt,
    },
  }
}

export function sealedFileName(venueName: string) {
  const slug =
    venueName
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'isletme'
  return `tellboss-menu-${slug}.tbmenu`
}
