import { describe, expect, it } from 'vitest'
import { MAX_IMAGE_DATA_URL_CHARS, sanitizeImageDataUrl } from './media'

describe('media policy', () => {
  it('keeps valid small png data url', () => {
    const url = 'data:image/png;base64,aaaa'
    const r = sanitizeImageDataUrl(url)
    expect(r.stripped).toBe(false)
    expect(r.imageDataUrl).toBe(url)
  })

  it('strips bad mime', () => {
    const r = sanitizeImageDataUrl('data:text/plain;base64,aaaa')
    expect(r.stripped).toBe(true)
    expect(r.reason).toBe('bad_mime')
  })

  it('strips oversized', () => {
    const url = `data:image/jpeg;base64,${'a'.repeat(MAX_IMAGE_DATA_URL_CHARS)}`
    const r = sanitizeImageDataUrl(url)
    expect(r.stripped).toBe(true)
    expect(r.reason).toBe('too_large')
  })
})
