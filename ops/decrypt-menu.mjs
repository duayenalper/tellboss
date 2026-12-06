#!/usr/bin/env node
/**
 * TellBoss şifreli menü paketini açar.
 * Kullanım:
 *   node ops/decrypt-menu.mjs path/to/file.menu
 *   TELLBOSS_MENU_PRIVATE_KEY_PATH=ops/tellboss-menu-private.pem node ops/decrypt-menu.mjs file.menu
 *
 * Platform import aynı algoritmayı `apps/api/src/catalog/sealed-menu.ts` ile kullanır.
 */
import { createPrivateKey, privateDecrypt, createDecipheriv } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const input = process.argv[2]
if (!input) {
  console.error('Kullanım: node ops/decrypt-menu.mjs <dosya.menu>')
  process.exit(1)
}

const keyPath =
  process.env.TELLBOSS_MENU_PRIVATE_KEY_PATH ||
  resolve(new URL('.', import.meta.url).pathname, 'tellboss-menu-private.pem')

const sealed = JSON.parse(readFileSync(input, 'utf8'))
if (sealed.schema !== 'tellboss-menu-sealed/v1') {
  console.error('Geçersiz paket şeması:', sealed.schema)
  process.exit(1)
}

const privateKey = createPrivateKey(readFileSync(keyPath))
const ek = Buffer.from(sealed.ek, 'base64')
const iv = Buffer.from(sealed.iv, 'base64')
const ct = Buffer.from(sealed.ct, 'base64')

const aesKey = privateDecrypt(
  {
    key: privateKey,
    padding: 4, // RSA_PKCS1_OAEP_PADDING
    oaepHash: 'sha256',
  },
  ek,
)

const decipher = createDecipheriv('aes-256-gcm', aesKey, iv)
const tag = ct.subarray(ct.length - 16)
const data = ct.subarray(0, ct.length - 16)
decipher.setAuthTag(tag)
const plain = Buffer.concat([decipher.update(data), decipher.final()])
const outPath = input.replace(/\.(tbmenu|menu)$/i, '') + '.decoded.json'
writeFileSync(outPath, plain)
console.log('Açıldı:', outPath)
console.log('Meta:', sealed.meta)
