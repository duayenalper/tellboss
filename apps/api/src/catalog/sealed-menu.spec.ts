import { createCipheriv, generateKeyPairSync, publicEncrypt, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { MENU_SCHEMA } from '@tellboss/menu-core'
import { decryptSealedMenu } from './sealed-menu'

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
