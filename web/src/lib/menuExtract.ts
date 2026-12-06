import { canvasToJpegDataUrl, fileToJpegDataUrl, pairImagesByOrder } from './menuImages'
import { parseMenuText } from './menuParse'
import type { MenuItemDraft } from './menuSchema'

export type ExtractResult = {
  items: MenuItemDraft[]
  rawText: string
  method: 'pdf-text' | 'ocr'
  pageDataUrls: string[]
  imagePool: string[]
}

async function loadPdf(file: File) {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()
  const data = new Uint8Array(await file.arrayBuffer())
  const doc = await pdfjs.getDocument({ data }).promise
  return { pdfjs, doc }
}

async function extractPdfText(doc: Awaited<ReturnType<typeof loadPdf>>['doc']): Promise<string> {
  const parts: string[] = []

  for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
    const page = await doc.getPage(pageNo)
    const content = await page.getTextContent()
    const lineMap = new Map<number, string[]>()

    for (const item of content.items) {
      if (!('str' in item) || !item.str?.trim()) continue
      const y = Math.round(('transform' in item ? item.transform[5] : 0) * 10) / 10
      const row = lineMap.get(y) ?? []
      row.push(item.str)
      lineMap.set(y, row)
    }

    const sortedYs = [...lineMap.keys()].sort((a, b) => b - a)
    for (const y of sortedYs) {
      parts.push((lineMap.get(y) ?? []).join(' ').trim())
    }
    parts.push('')
  }

  return parts.join('\n')
}

async function renderPdfPages(
  doc: Awaited<ReturnType<typeof loadPdf>>['doc'],
  maxPages = 6,
): Promise<{ canvases: HTMLCanvasElement[]; dataUrls: string[] }> {
  const canvases: HTMLCanvasElement[] = []
  const dataUrls: string[] = []
  const limit = Math.min(doc.numPages, maxPages)

  for (let pageNo = 1; pageNo <= limit; pageNo++) {
    const page = await doc.getPage(pageNo)
    const viewport = page.getViewport({ scale: 2 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    await page.render({ canvasContext: ctx, viewport, canvas }).promise
    canvases.push(canvas)
    dataUrls.push(await canvasToJpegDataUrl(canvas, 1400, 0.82))
  }

  return { canvases, dataUrls }
}

/** PDF içindeki gömülü raster görselleri çıkarır (ürün fotoğrafları). */
async function extractEmbeddedImages(
  pdfjs: typeof import('pdfjs-dist'),
  doc: Awaited<ReturnType<typeof loadPdf>>['doc'],
  onProgress?: (msg: string) => void,
): Promise<string[]> {
  const out: string[] = []
  const seen = new Set<string>()
  const maxImages = 48

  for (let pageNo = 1; pageNo <= doc.numPages && out.length < maxImages; pageNo++) {
    onProgress?.(`Sayfa ${pageNo}: görseller…`)
    const page = await doc.getPage(pageNo)
    const ops = await page.getOperatorList()
    const names: string[] = []

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i]
      if (
        fn === pdfjs.OPS.paintImageXObject ||
        fn === pdfjs.OPS.paintInlineImageXObject ||
        fn === pdfjs.OPS.paintImageXObjectRepeat
      ) {
        const name = ops.argsArray[i]?.[0]
        if (typeof name === 'string') names.push(name)
      }
    }

    for (const name of names) {
      if (out.length >= maxImages) break
      try {
        const img = await new Promise<any>((resolve, reject) => {
          let settled = false
          const timer = window.setTimeout(() => {
            if (!settled) {
              settled = true
              reject(new Error('timeout'))
            }
          }, 2500)
          page.objs.get(name, (value: unknown) => {
            if (settled) return
            settled = true
            window.clearTimeout(timer)
            resolve(value)
          })
        })

        const dataUrl = await rasterObjectToDataUrl(img)
        if (!dataUrl) continue
        const key = `${dataUrl.length}:${dataUrl.slice(32, 96)}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push(dataUrl)
      } catch {
        // görsel objesi hazır değil / decode edilemedi
      }
    }
  }

  return out
}

async function rasterObjectToDataUrl(img: any): Promise<string | null> {
  if (!img) return null

  if (typeof img === 'string' && img.startsWith('data:')) return img

  if (typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap) {
    return canvasToJpegDataUrl(img)
  }

  if (img instanceof HTMLCanvasElement || img instanceof HTMLImageElement) {
    return canvasToJpegDataUrl(img)
  }

  const width = img.width ?? img.originalWidth
  const height = img.height ?? img.originalHeight
  const data = img.data
  if (!width || !height || !data) return null
  if (width < 48 || height < 48) return null // ikon / çizgi atla
  if (width * height > 12_000_000) return null

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const imageData = ctx.createImageData(width, height)
  const src = data instanceof Uint8ClampedArray ? data : new Uint8ClampedArray(data)

  if (src.length === width * height * 4) {
    imageData.data.set(src)
  } else if (src.length === width * height * 3) {
    for (let i = 0, j = 0; i < src.length; i += 3, j += 4) {
      imageData.data[j] = src[i]
      imageData.data[j + 1] = src[i + 1]
      imageData.data[j + 2] = src[i + 2]
      imageData.data[j + 3] = 255
    }
  } else if (src.length === width * height) {
    for (let i = 0, j = 0; i < src.length; i++, j += 4) {
      const v = src[i]
      imageData.data[j] = v
      imageData.data[j + 1] = v
      imageData.data[j + 2] = v
      imageData.data[j + 3] = 255
    }
  } else {
    return null
  }

  ctx.putImageData(imageData, 0, 0)
  return canvasToJpegDataUrl(canvas)
}

async function ocrImageSource(source: HTMLCanvasElement | File | Blob): Promise<string> {
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker('tur+eng')
  try {
    const { data } = await worker.recognize(source)
    return data.text
  } finally {
    await worker.terminate()
  }
}

export async function extractMenuFromFile(
  file: File,
  onProgress?: (msg: string) => void,
): Promise<ExtractResult> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  const isImage = file.type.startsWith('image/')

  if (!isPdf && !isImage) {
    throw new Error('PDF veya görsel (JPG/PNG/WEBP) yükleyin.')
  }

  if (isImage) {
    onProgress?.('Görsel hazırlanıyor…')
    const pageDataUrl = await fileToJpegDataUrl(file, 1400)
    onProgress?.('OCR çalışıyor…')
    const rawText = await ocrImageSource(file)
    // Tek sayfa fotoğrafında ürün kırpımı kullanıcıdan; otomatik tüm ürüne aynı görsel verilmez.
    return {
      items: parseMenuText(rawText),
      rawText,
      method: 'ocr',
      pageDataUrls: [pageDataUrl],
      imagePool: [],
    }
  }

  onProgress?.('PDF açılıyor…')
  const { pdfjs, doc } = await loadPdf(file)

  onProgress?.('Sayfalar çiziliyor…')
  const { canvases, dataUrls: pageDataUrls } = await renderPdfPages(doc)

  onProgress?.('Gömülü ürün görselleri…')
  const imagePool = await extractEmbeddedImages(pdfjs, doc, onProgress)

  onProgress?.('PDF metni okunuyor…')
  const pdfText = await extractPdfText(doc)
  const dense = pdfText.replace(/\s+/g, ' ').trim()

  let rawText = pdfText
  let method: 'pdf-text' | 'ocr' = 'pdf-text'

  if (dense.length < 40) {
    onProgress?.('Taranmış PDF — OCR…')
    method = 'ocr'
    const chunks: string[] = []
    for (let i = 0; i < canvases.length; i++) {
      onProgress?.(`OCR sayfa ${i + 1}/${canvases.length}…`)
      chunks.push(await ocrImageSource(canvases[i]))
    }
    rawText = chunks.join('\n\n')
  }

  const parsed = parseMenuText(rawText)
  const items = pairImagesByOrder(parsed, imagePool)

  return { items, rawText, method, pageDataUrls, imagePool }
}
