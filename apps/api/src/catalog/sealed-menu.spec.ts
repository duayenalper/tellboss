import { createCipheriv, generateKeyPairSync, publicEncrypt, randomBytes } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MENU_PACKAGE_SCHEMA, MENU_SCHEMA, parseMenuJson } from '@tellboss/menu-core'
import { decryptSealedMenu, loadMenuPayload } from './sealed-menu'

function sealWithKey(publicKeyPem: string, plain: object) {
  const aesKey = randomBytes(32)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', aesKey, iv)
  const body = Buffer.concat([
    cipher.update(Buffer.from(JSON.stringify(plain), 'utf8')),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()
  const ct = Buffer.concat([body, tag])
  const ek = publicEncrypt(
    { key: publicKeyPem, padding: 4, oaepHash: 'sha256' },
    aesKey,
  )
  return {
    schema: 'tellboss-menu-sealed/v1',
    ek: ek.toString('base64'),
    iv: iv.toString('base64'),
    ct: ct.toString('base64'),
  }
}

describe('sealed menu decrypt', () => {
  it('round-trips sealed payload with ephemeral RSA key', () => {
    const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const menu = {
      schema: MENU_SCHEMA,
      exportedAt: new Date().toISOString(),
      venueName: 'Seal Test',
      currency: 'TRY',
      source: { fileName: 't.pdf', method: 'manual' },
      categories: [
        {
          name: 'A',
          sections: [{ name: null, items: [{ name: 'X', price: 10, description: '', available: true }] }],
        },
      ],
    }
    const sealed = sealWithKey(publicKey.export({ type: 'pkcs1', format: 'pem' }) as string, menu)
    const plain = decryptSealedMenu(sealed, privateKey.export({ type: 'pkcs1', format: 'pem' }))
    expect(JSON.parse(plain).venueName).toBe('Seal Test')
  })
})

describe('menu package file loader', () => {
  it('loads new package without any private key and preserves catalog validation', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tellboss-menu-'))
    const path = join(dir, 'new.menu')
    const menu = {
      schema: MENU_SCHEMA, exportedAt: '2026-12-10', venueName: 'Test Cafe', currency: 'TRY',
      source: { fileName: 'manual', method: 'manual' },
      categories: [{ name: 'A', nameEn: 'A EN', sections: [{ name: null, items: [
        { name: 'Çay', nameEn: 'Tea', price: 15.5, description: '', available: true },
      ] }] }],
    }
    vi.stubEnv('TELLBOSS_MENU_PRIVATE_KEY_PATH', join(dir, 'missing.pem'))
    try {
      writeFileSync(path, JSON.stringify({ schema: MENU_PACKAGE_SCHEMA, menu }))
      expect(parseMenuJson(loadMenuPayload(path))).toEqual({ ok: true, menu })
    } finally {
      vi.unstubAllEnvs()
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('explains missing key for legacy files without affecting new packages', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tellboss-menu-'))
    const path = join(dir, 'legacy.menu')
    vi.stubEnv('TELLBOSS_MENU_PRIVATE_KEY_PATH', join(dir, 'missing.pem'))
    try {
      writeFileSync(path, JSON.stringify({ schema: 'tellboss-menu-sealed/v1', ek: '', iv: '', ct: '' }))
      expect(() => loadMenuPayload(path)).toThrow('legacy_menu_private_key_required')
    } finally {
      vi.unstubAllEnvs()
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('loads old encrypted files using their matching key', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tellboss-menu-'))
    const path = join(dir, 'legacy.menu')
    const keyPath = join(dir, 'legacy.pem')
    const pair = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const menu = { schema: MENU_SCHEMA, venueName: 'Legacy test' }
    vi.stubEnv('TELLBOSS_MENU_PRIVATE_KEY_PATH', keyPath)
    try {
      writeFileSync(keyPath, pair.privateKey.export({ type: 'pkcs1', format: 'pem' }), { mode: 0o600 })
      writeFileSync(path, JSON.stringify(sealWithKey(pair.publicKey.export({ type: 'pkcs1', format: 'pem' }) as string, menu)))
      expect(JSON.parse(loadMenuPayload(path))).toEqual(menu)
    } finally {
      vi.unstubAllEnvs()
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
