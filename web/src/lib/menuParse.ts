import { newItemId, type MenuItemDraft } from './menuSchema'

const PRICE_TAIL =
  /(?:^|\s)(?:₺|TL|TRY)?\s*(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:₺|TL|TRY)?\s*$/i
const PRICE_ONLY = /^(?:₺|TL|TRY)?\s*\d{1,5}(?:[.,]\d{1,2})?\s*(?:₺|TL|TRY)?$/i

/** Ana kategori — menü omurgası (sticky şerit). \b Türkçe harflerde kırılır; $ / boşluk kullan. */
const CATEGORY_HINT =
  /^(kahve|kahveler|çay|çaylar|içecek|içecekler|soğuk|sıcak|tatlı|tatlılar|pasta|pastalar|ana\s*yemek|yemekler|başlangıç|başlangıçlar|salata|salatalar|atıştırmalık|nargile|biralar?|şarap|kokteyl|kokteyller|menü|sandwich|burger|pizza|çorba|dessert|drinks?|coffee|mains?|starters?|sides?|breakfast|brunch|meze|deniz|et|tavuk|vegan|vejetaryen)(?:\s|$)/i

/** Alt kategori — kategori altındaki grup başlıkları */
const SUBCATEGORY_HINT =
  /^(espresso|filtre|sütlü|bitki|bitkisel|milkshake|smoothie|klasik|özel|günün|chef|imza|seasonal|mevsim|light|premium|kids|çocuk|tek\s*kişilik|paylaşımlı)(?:\s|$)/i

const NOISE =
  /^(tel|telefon|www\.|http|instagram|@|adres|açık|kapalı|wifi|kdv|fiyatlar|menu|menü|sayfa|page|vat)(?:\s|$|[:.])/i

function parsePrice(raw: string): number | null {
  const cleaned = raw.replace(',', '.')
  const n = Number.parseFloat(cleaned)
  if (!Number.isFinite(n) || n < 0 || n > 100_000) return null
  return Math.round(n * 100) / 100
}

function cleanLine(line: string) {
  return line
    .replace(/\u00a0/g, ' ')
    .replace(/[·•●▪◦]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function letterRatio(line: string) {
  const letters = line.replace(/[^A-Za-zÀ-ÖØ-öø-ÿĞğÜüŞşİıÇç]/g, '')
  return { letters, upper: letters.length > 0 && letters === letters.toLocaleUpperCase('tr-TR') }
}

function looksLikeCategory(line: string) {
  if (line.length < 2 || line.length > 48) return false
  if (PRICE_TAIL.test(line)) return false
  if (CATEGORY_HINT.test(line)) return true
  const { letters, upper } = letterRatio(line)
  if (letters.length < 3) return false
  // Kısa ALL CAPS başlıklar ana kategori
  return upper && line.split(/\s+/).length <= 5
}

function looksLikeSubcategory(line: string, hasCategory: boolean) {
  if (!hasCategory) return false
  if (line.length < 2 || line.length > 36) return false
  if (PRICE_TAIL.test(line)) return false
  if (looksLikeCategory(line)) return false
  // Açıklama kokusu: bağlaç / tarif dili
  if (/\b(ile|ve|with|and|üzerine|yanında|servis|şurup|sos)\b/i.test(line)) return false
  if (SUBCATEGORY_HINT.test(line)) return true
  const { letters, upper } = letterRatio(line)
  if (letters.length < 3) return false
  // ALL CAPS zaten kategori; alt kategori kısa Title Case başlık
  if (upper) return false
  const words = line.split(/\s+/)
  if (words.length > 3) return false
  // En az bir büyük harfle başlayan kelime (başlık hissi)
  const titled = words.some((w) => /^[A-ZÀ-ÖØ-ÞĞÜŞİÇ]/.test(w))
  const mostlyLower = (line.match(/[a-zà-öø-ÿğüşıç]/g) || []).length > letters.length * 0.55
  return titled && !mostlyLower
}

/**
 * Duayenpdf’deki “PDF → ayrı soru kartları” mantığının menü karşılığı:
 * satırları kategori → alt kategori → ürün kartlarına ayırır.
 */
export function parseMenuText(raw: string): MenuItemDraft[] {
  const lines = raw
    .split(/\r?\n/)
    .map(cleanLine)
    .filter((l) => l.length > 0)
    .filter((l) => !NOISE.test(l))

  const items: MenuItemDraft[] = []
  let category = 'Genel'
  let subcategory = ''
  let pendingName: string | null = null
  let pendingDesc: string | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    if (looksLikeCategory(line) && !PRICE_TAIL.test(line)) {
      category = line
      subcategory = ''
      pendingName = null
      pendingDesc = null
      continue
    }

    if (looksLikeSubcategory(line, category !== 'Genel' || items.length > 0) && !PRICE_TAIL.test(line)) {
      subcategory = line
      pendingName = null
      pendingDesc = null
      continue
    }

    if (PRICE_ONLY.test(line) && pendingName) {
      const priceMatch = line.match(/(\d{1,5}(?:[.,]\d{1,2})?)/)
      items.push({
        id: newItemId(),
        name: pendingName,
        price: priceMatch ? parsePrice(priceMatch[1]) : null,
        description: pendingDesc ?? '',
        category,
        subcategory,
        available: true,
      })
      pendingName = null
      pendingDesc = null
      continue
    }

    const priced = line.match(PRICE_TAIL)
    if (priced) {
      const name = line.slice(0, priced.index).replace(/[-–—:.\s]+$/, '').trim()
      if (name.length >= 2) {
        items.push({
          id: newItemId(),
          name,
          price: parsePrice(priced[1]),
          description: pendingDesc ?? '',
          category,
          subcategory,
          available: true,
        })
        pendingName = null
        pendingDesc = null
        continue
      }
    }

    const next = lines[i + 1]
    if (next && PRICE_ONLY.test(next) && line.length >= 2 && line.length <= 80) {
      pendingName = line
      continue
    }

    // Açıklama satırı: önceki ürünün altına veya bekleyen isme
    if (
      line.length >= 8 &&
      line.length <= 120 &&
      !looksLikeCategory(line) &&
      !looksLikeSubcategory(line, true) &&
      /[a-zà-öø-ÿğüşıç]/.test(line) &&
      !PRICE_TAIL.test(line)
    ) {
      if (pendingName) {
        pendingDesc = line
        continue
      }
      if (items.length) {
        const last = items[items.length - 1]
        if (!last.description) last.description = line
        continue
      }
    }

    if (
      line.length >= 2 &&
      line.length <= 70 &&
      !looksLikeCategory(line) &&
      /[A-Za-zÀ-ÖØ-öø-ÿĞğÜüŞşİıÇç]/.test(line)
    ) {
      items.push({
        id: newItemId(),
        name: line,
        price: null,
        description: '',
        category,
        subcategory,
        available: true,
      })
    }
  }

  const seen = new Set<string>()
  return items.filter((item) => {
    const key = `${item.category}::${item.subcategory}::${item.name}`.toLocaleLowerCase('tr-TR')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
