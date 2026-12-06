const ALLOWED_PREFIX = /^data:image\/(jpeg|jpg|png|webp);base64,/i
/** ~375KB binary ≈ base64 data URL üst sınırı (MVP). */
export const MAX_IMAGE_DATA_URL_CHARS = 500_000

export type MediaPolicyResult = {
  imageDataUrl?: string
  stripped: boolean
  reason?: 'missing' | 'bad_mime' | 'too_large'
}

export function sanitizeImageDataUrl(raw: string | undefined): MediaPolicyResult {
  if (!raw) return { stripped: false, reason: 'missing' }
  if (!ALLOWED_PREFIX.test(raw)) {
    return { stripped: true, reason: 'bad_mime' }
  }
  if (raw.length > MAX_IMAGE_DATA_URL_CHARS) {
    return { stripped: true, reason: 'too_large' }
  }
  return { imageDataUrl: raw, stripped: false }
}
