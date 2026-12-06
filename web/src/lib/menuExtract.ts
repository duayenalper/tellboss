import { canvasToJpegDataUrl, fileToJpegDataUrl } from './menuImages'
import { parseMenuText } from './menuParse'
import { newItemId, type MenuItemDraft } from './menuSchema'

export type ExtractResult = {
  items: MenuItemDraft[]
  rawText: string
  method: 'pdf-text' | 'ocr'
  pageDataUrls: string[]
  imagePool: string[]
}

type PlacedImage = {
  dataUrl: string
  page: number
  /** PDF kullanıcı biriminde, sayfa alt-sol orijin — normalize 0..1 */
  nx: number
  ny: number
  nw: number
  nh: number
  used?: boolean
}

type PlacedLine = {
  text: string
  page: number
  nx: number
  ny: number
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

async function rasterObjectToDataUrl(img: any): Promise<string | null> {
  if (!img) return null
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
  if (width < 56 || height < 56) return null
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

/**
 * Gömülü görselleri sayfa konumlarıyla çıkarır.
 * paintImageXObject argümanından önce gelen transform matrisini okur.
 */
async function extractPlacedImages(
  pdfjs: typeof import('pdfjs-dist'),
  doc: Awaited<ReturnType<typeof loadPdf>>['doc'],
  onProgress?: (msg: string) => void,
): Promise<PlacedImage[]> {
  const out: PlacedImage[] = []
  const seen = new Set<string>()
  const maxImages = 48

  for (let pageNo = 1; pageNo <= doc.numPages && out.length < maxImages; pageNo++) {
    onProgress?.(`Sayfa ${pageNo}: görseller konumlanıyor…`)
    const page = await doc.getPage(pageNo)
    const viewport = page.getViewport({ scale: 1 })
    const ops = await page.getOperatorList()
    let ctm: number[] = [1, 0, 0, 1, 0, 0]

    const multiply = (m: number[], n: number[]) => [
      m[0] * n[0] + m[2] * n[1],
      m[1] * n[0] + m[3] * n[1],
      m[0] * n[2] + m[2] * n[3],
      m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4],
      m[1] * n[4] + m[3] * n[5] + m[5],
    ]

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i]
      const args = ops.argsArray[i] as any[]

      if (fn === pdfjs.OPS.transform && args?.length >= 6) {
        ctm = multiply(ctm, args.slice(0, 6).map(Number))
        continue
      }
      if (fn === pdfjs.OPS.save) {
        // basit yığın yok — menü PDF’lerinde genelde yeterli
        continue
      }
      if (fn === pdfjs.OPS.restore) {
        ctm = [1, 0, 0, 1, 0, 0]
        continue
      }

      const isPaint =
        fn === pdfjs.OPS.paintImageXObject ||
        fn === pdfjs.OPS.paintInlineImageXObject ||
        fn === pdfjs.OPS.paintImageXObjectRepeat
      if (!isPaint) continue

      const name = args?.[0]
      if (typeof name !== 'string') continue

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
        const key = `${dataUrl.length}:${dataUrl.slice(40, 120)}`
        if (seen.has(key)) continue
        seen.add(key)

        // PDF image space is 1x1; CTM maps to user space
        const x = ctm[4]
        const y = ctm[5]
        const w = Math.hypot(ctm[0], ctm[1]) || 1
        const h = Math.hypot(ctm[2], ctm[3]) || 1
        // normalize with top-left feel: ny=0 top
        const nx = x / viewport.width
        const ny = 1 - (y + h) / viewport.height
        const nw = w / viewport.width
        const nh = h / viewport.height

        out.push({
          dataUrl,
          page: pageNo,
          nx: clamp01(nx),
          ny: clamp01(ny),
          nw: Math.max(0.01, nw),
          nh: Math.max(0.01, nh),
        })
      } catch {
        // skip
      }
    }
  }

  return out
}

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0
  return Math.min(1, Math.max(0, n))
}

async function extractPlacedLines(
  doc: Awaited<ReturnType<typeof loadPdf>>['doc'],
): Promise<{ lines: PlacedLine[]; rawText: string }> {
  const lines: PlacedLine[] = []
  const rawParts: string[] = []

  for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
    const page = await doc.getPage(pageNo)
    const viewport = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()
    const buckets = new Map<number, { strs: string[]; x: number; y: number }>()

    for (const item of content.items) {
      if (!('str' in item) || !item.str?.trim()) continue
      const tx = item.transform?.[4] ?? 0
      const ty = item.transform?.[5] ?? 0
      const key = Math.round(ty)
      const row = buckets.get(key) ?? { strs: [] as string[], x: tx, y: ty }
      row.strs.push(String(item.str))
      row.x = Math.min(row.x, tx)
      buckets.set(key, row)
    }

    const sorted = [...buckets.entries()].sort((a, b) => b[0] - a[0])
    for (const [, row] of sorted) {
      const text = row.strs.join(' ').replace(/\s+/g, ' ').trim()
      if (!text) continue
      lines.push({
        text,
        page: pageNo,
        nx: clamp01(row.x / viewport.width),
        ny: clamp01(1 - row.y / viewport.height),
      })
      rawParts.push(text)
    }
    rawParts.push('')
  }

  return { lines, rawText: rawParts.join('\n') }
}

const PRICE_TAIL =
  /(?:^|\s)(?:₺|TL|TRY)?\s*(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:₺|TL|TRY)?\s*$/i
const CATEGORY_HINT =
  /^(kahve|çay|içecek|soğuk|sıcak|tatlı|pasta|ana\s*yemek|başlangıç|salata|atıştırmalık|nargile|biralar?|şarap|kokteyl|menü|breakfast|coffee|dessert|mains?|drinks?)\b/i

function parsePrice(raw: string): number | null {
  const n = Number.parseFloat(raw.replace(',', '.'))
  if (!Number.isFinite(n) || n < 0 || n > 100_000) return null
  return Math.round(n * 100) / 100
}

function looksLikeCategory(line: string) {
  if (line.length < 2 || line.length > 42) return false
  if (PRICE_TAIL.test(line)) return false
  if (CATEGORY_HINT.test(line)) return true
  const letters = line.replace(/[^A-Za-zÀ-ÖØ-öø-ÿĞğÜüŞşİıÇç]/g, '')
  if (letters.length < 3) return false
  return letters === letters.toLocaleUpperCase('tr-TR') && line.split(' ').length <= 5
}

type DraftWithPos = MenuItemDraft & { page: number; nx: number; ny: number }

function draftsFromPlacedLines(lines: PlacedLine[]): DraftWithPos[] {
  const items: DraftWithPos[] = []
  let category = 'Genel'

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const text = line.text
    if (looksLikeCategory(text) && !PRICE_TAIL.test(text)) {
      category = text
      continue
    }

    const priced = text.match(PRICE_TAIL)
    if (priced) {
      const name = text.slice(0, priced.index).replace(/[-–—:.\s]+$/, '').trim()
      if (name.length >= 2) {
        items.push({
          id: newItemId(),
          name,
          price: parsePrice(priced[1]),
          description: '',
          category,
          available: true,
          page: line.page,
          nx: line.nx,
          ny: line.ny,
        })
      }
      continue
    }

    const next = lines[i + 1]
    if (next && /^(?:₺|TL|TRY)?\s*\d{1,5}(?:[.,]\d{1,2})?\s*(?:₺|TL|TRY)?$/i.test(next.text)) {
      const pm = next.text.match(/(\d{1,5}(?:[.,]\d{1,2})?)/)
      items.push({
        id: newItemId(),
        name: text,
        price: pm ? parsePrice(pm[1]) : null,
        description: '',
        category,
        available: true,
        page: line.page,
        nx: line.nx,
        ny: line.ny,
      })
      i++
    }
  }

  return items
}

/** Her ürün için en yakın (aynı sayfa, tercihen üstte/yanında) görseli seç. */
function matchImagesToItems(items: DraftWithPos[], images: PlacedImage[]): MenuItemDraft[] {
  const pool = images.map((img) => ({ ...img, used: false }))

  return items.map(({ page, nx, ny, ...item }) => {
    let best: PlacedImage | null = null
    let bestScore = Infinity

    for (const img of pool) {
      if (img.used || img.page !== page) continue
      const icx = img.nx + img.nw / 2
      const icy = img.ny + img.nh / 2
      // Metin genelde görselin altında veya yanında
      const dy = ny - icy
      const dx = nx - icx
      const score =
        Math.abs(dx) * 1.1 +
        Math.abs(dy) * 1.4 +
        (dy < -0.35 ? 0.8 : 0) + // metin görselin çok üstündeyse cezalandır
        (img.nw * img.nh < 0.01 ? 0.5 : 0)

      if (score < bestScore) {
        bestScore = score
        best = img
      }
    }

    // Eşik: çok uzaksa bağlama
    if (best && bestScore < 0.85) {
      best.used = true
      return { ...item, imageDataUrl: best.dataUrl }
    }

    return item
  })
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
    onProgress?.('Menü görseli hazırlanıyor…')
    const pageDataUrl = await fileToJpegDataUrl(file, 1400)
    onProgress?.('Yazılar okunuyor (OCR)…')
    const rawText = await ocrImageSource(file)
    onProgress?.('Ürün satırları ayrılıyor…')
    return {
      items: parseMenuText(rawText),
      rawText,
      method: 'ocr',
      pageDataUrls: [pageDataUrl],
      imagePool: [],
    }
  }

  onProgress?.('PDF dijitalleştiriliyor…')
  const { pdfjs, doc } = await loadPdf(file)

  onProgress?.('Sayfalar çiziliyor…')
  const { canvases, dataUrls: pageDataUrls } = await renderPdfPages(doc)

  onProgress?.('Ürün görselleri konumlanıyor…')
  const placedImages = await extractPlacedImages(pdfjs, doc, onProgress)
  const imagePool = placedImages.map((p) => p.dataUrl)

  onProgress?.('Menü metni okunuyor…')
  const { lines, rawText: pdfText } = await extractPlacedLines(doc)
  const dense = pdfText.replace(/\s+/g, ' ').trim()

  let rawText = pdfText
  let method: 'pdf-text' | 'ocr' = 'pdf-text'
  let items: MenuItemDraft[]

  if (dense.length >= 40) {
    onProgress?.('Yazı ↔ görsel eşleniyor…')
    const drafts = draftsFromPlacedLines(lines)
    items = matchImagesToItems(drafts, placedImages)
    // metin parse zayıfsa klasik parse + sırayla kalan görseller
    if (items.length < 2) {
      const fallback = parseMenuText(pdfText)
      items = fallback.map((it, i) => ({
        ...it,
        imageDataUrl: it.imageDataUrl || imagePool[i],
      }))
    }
  } else {
    onProgress?.('Taranmış PDF — OCR…')
    method = 'ocr'
    const chunks: string[] = []
    for (let i = 0; i < canvases.length; i++) {
      onProgress?.(`OCR sayfa ${i + 1}/${canvases.length}…`)
      chunks.push(await ocrImageSource(canvases[i]))
    }
    rawText = chunks.join('\n\n')
    const fallback = parseMenuText(rawText)
    items = fallback.map((it, i) => ({
      ...it,
      imageDataUrl: it.imageDataUrl || imagePool[i],
    }))
  }

  onProgress?.('Dijital menü hazırlanıyor…')
  return { items, rawText, method, pageDataUrls, imagePool }
}
