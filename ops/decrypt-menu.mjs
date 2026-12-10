#!/usr/bin/env node
/**
 * TellBoss menü paketini önizleme için JSON'a çıkarır.
 * Eski şifreli paketlerde mevcut private key gerekir; yeni paketlerde gerekmez.
 * Kullanım: node ops/decrypt-menu.mjs path/to/file.menu
 * Yayınlama yapmaz. Tam içerik doğrulaması platform import sırasında yapılır.
 */
import { createPrivateKey, privateDecrypt, createDecipheriv } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const input = process.argv[2]
if (!input) {
  console.error('Kullanım: node ops/decrypt-menu.mjs <dosya.menu>')
  process.exit(1)
}

try {
  const packet = JSON.parse(readFileSync(input, 'utf8'))
  let menu
  if (packet?.schema === 'tellboss-menu-package/v1') {
    menu = packet.menu
  } else if (packet?.schema === 'tellboss-menu-sealed/v1') {
    const keyPath = process.env.TELLBOSS_MENU_PRIVATE_KEY_PATH ||
      resolve(fileURLToPath(new URL('.', import.meta.url)), 'tellboss-menu-private.pem')
    if (!existsSync(keyPath)) throw new Error('legacy_menu_private_key_required')
    const privateKey = createPrivateKey(readFileSync(keyPath))
    const ek = Buffer.from(packet.ek, 'base64')
    const iv = Buffer.from(packet.iv, 'base64')
    const ct = Buffer.from(packet.ct, 'base64')
    const aesKey = privateDecrypt({ key: privateKey, padding: 4, oaepHash: 'sha256' }, ek)
    const decipher = createDecipheriv('aes-256-gcm', aesKey, iv)
    decipher.setAuthTag(ct.subarray(ct.length - 16))
    menu = JSON.parse(Buffer.concat([decipher.update(ct.subarray(0, ct.length - 16)), decipher.final()]).toString('utf8'))
  } else {
    throw new Error('invalid_menu_package_schema')
  }
  if (menu?.schema !== 'tellboss-menu/v1') throw new Error('invalid_menu_schema')
  const outPath = input.replace(/\.(tbmenu|menu)$/i, '') + '.decoded.json'
  writeFileSync(outPath, JSON.stringify(menu, null, 2))
  console.log('Önizleme JSON dosyası:', outPath)
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
}
