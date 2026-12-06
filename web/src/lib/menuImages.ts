/** Görselleri sıkıştırıp data URL’e çevirir (JSON boyutu için). */
export async function canvasToJpegDataUrl(
  source: HTMLCanvasElement | HTMLImageElement | ImageBitmap,
  maxEdge = 720,
  quality = 0.74,
): Promise<string> {
  const w = 'width' in source ? source.width : (source as ImageBitmap).width
  const h = 'height' in source ? source.height : (source as ImageBitmap).height
  const scale = Math.min(1, maxEdge / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas desteklenmiyor')
  ctx.drawImage(source as CanvasImageSource, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

export async function fileToJpegDataUrl(file: File, maxEdge = 720): Promise<string> {
  const bitmap = await createImageBitmap(file)
  try {
    return await canvasToJpegDataUrl(bitmap, maxEdge)
  } finally {
    bitmap.close()
  }
}

export async function cropDataUrl(
  pageDataUrl: string,
  box: { x: number; y: number; w: number; h: number },
  natural: { w: number; h: number },
): Promise<string> {
  const img = await loadImage(pageDataUrl)
  const sx = Math.max(0, Math.round((box.x / natural.w) * img.naturalWidth))
  const sy = Math.max(0, Math.round((box.y / natural.h) * img.naturalHeight))
  const sw = Math.max(1, Math.round((box.w / natural.w) * img.naturalWidth))
  const sh = Math.max(1, Math.round((box.h / natural.h) * img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = sw
  canvas.height = sh
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas desteklenmiyor')
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
  return canvasToJpegDataUrl(canvas)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Görsel yüklenemedi'))
    img.src = src
  })
}

/** Görsel havuzunu ürünlerle sıraya göre eşler. */
export function pairImagesByOrder<T extends { imageDataUrl?: string }>(
  items: T[],
  images: string[],
): T[] {
  if (!images.length) return items
  return items.map((item, i) => ({
    ...item,
    imageDataUrl: item.imageDataUrl || images[i] || images[i % images.length],
  }))
}
