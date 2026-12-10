import { createPrivateKey, privateDecrypt, createDecipheriv } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export type SealedMenuPackage = {
  schema: string
  ek: string
  iv: string
  ct: string
  meta?: unknown
}

export function defaultPrivateKeyPath() {
  if (process.env.TELLBOSS_MENU_PRIVATE_KEY_PATH) {
    return process.env.TELLBOSS_MENU_PRIVATE_KEY_PATH
  }
  const candidates = [
    resolve(process.cwd(), 'ops/tellboss-menu-private.pem'),
    resolve(process.cwd(), '../../ops/tellboss-menu-private.pem'),
  ]
  for (const p of candidates) {
    if (existsSync(p)) return p
  }
  return candidates[0]!
}

/** Opens tellboss-menu-sealed/v1 → plaintext UTF-8 JSON string. */
export function decryptSealedMenu(
  sealed: SealedMenuPackage,
  privateKeyPem: string | Buffer,
): string {
  if (sealed.schema !== 'tellboss-menu-sealed/v1') {
    throw new Error('invalid_sealed_schema')
  }
  const privateKey = createPrivateKey(privateKeyPem)
  const ek = Buffer.from(sealed.ek, 'base64')
  const iv = Buffer.from(sealed.iv, 'base64')
  const ct = Buffer.from(sealed.ct, 'base64')

  const aesKey = privateDecrypt(
    {
      key: privateKey,
      padding: 4,
      oaepHash: 'sha256',
    },
    ek,
  )

  const decipher = createDecipheriv('aes-256-gcm', aesKey, iv)
  const tag = ct.subarray(ct.length - 16)
  const data = ct.subarray(0, ct.length - 16)
  decipher.setAuthTag(tag)
  const plain = Buffer.concat([decipher.update(data), decipher.final()])
  return plain.toString('utf8')
}

export function decryptSealedMenuFile(filePath: string, keyPath = defaultPrivateKeyPath()) {
  const sealed = JSON.parse(readFileSync(filePath, 'utf8')) as SealedMenuPackage
  const pem = readFileSync(keyPath)
  return decryptSealedMenu(sealed, pem)
}

export function loadMenuPayload(filePath: string): string {
  const raw = readFileSync(filePath, 'utf8')
  const trimmed = raw.trim()
  if (trimmed.startsWith('{')) {
    const obj = JSON.parse(trimmed) as { schema?: string }
    if (obj.schema === 'tellboss-menu-sealed/v1') {
      const keyPath = defaultPrivateKeyPath()
      if (!existsSync(keyPath)) throw new Error('legacy_menu_private_key_required')
      return decryptSealedMenu(obj as SealedMenuPackage, readFileSync(keyPath))
    }
  }
  return raw
}
