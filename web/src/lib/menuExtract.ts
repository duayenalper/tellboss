import { parseMenuText } from './menuParse'
import type { MenuItemDraft } from './menuSchema'

export type ExtractResult = {
  items: MenuItemDraft[]
  rawText: string
  method: 'pdf-text' | 'ocr'
}

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()

  const data = new Uint8Array(await file.arrayBuffer())
  const doc = await pdfjs.getDocument({ data }).promise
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

async function renderPdfPagesToCanvases(file: File, maxPages = 4): Promise<HTMLCanvasElement[]> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()

  const data = new Uint8Array(await file.arrayBuffer())
  const doc = await pdfjs.getDocument({ data }).promise
  const canvases: HTMLCanvasElement[] = []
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
  }

  return canvases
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
    onProgress?.('Görsel OCR çalışıyor…')
    const rawText = await ocrImageSource(file)
    return { items: parseMenuText(rawText), rawText, method: 'ocr' }
  }

  onProgress?.('PDF metni okunuyor…')
  const pdfText = await extractPdfText(file)
  const dense = pdfText.replace(/\s+/g, ' ').trim()

  if (dense.length >= 40) {
    return { items: parseMenuText(pdfText), rawText: pdfText, method: 'pdf-text' }
  }

  onProgress?.('Taranmış PDF — OCR başlıyor…')
  const canvases = await renderPdfPagesToCanvases(file)
  const chunks: string[] = []
  for (let i = 0; i < canvases.length; i++) {
    onProgress?.(`OCR sayfa ${i + 1}/${canvases.length}…`)
    chunks.push(await ocrImageSource(canvases[i]))
  }
  const rawText = chunks.join('\n\n')
  return { items: parseMenuText(rawText), rawText, method: 'ocr' }
}
