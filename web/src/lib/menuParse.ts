import { newItemId, type MenuItemDraft } from './menuSchema'

const PRICE_TAIL =
  /(?:^|\s)(?:₺|TL|TRY)?\s*(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:₺|TL|TRY)?\s*$/i
const PRICE_ONLY = /^(?:₺|TL|TRY)?\s*\d{1,5}(?:[.,]\d{1,2})?\s*(?:₺|TL|TRY)?$/i
const CATEGORY_HINT =
  /^(kahve|çay|içecek|soğuk|sıcak|tatlı|pasta|ana\s*yemek|başlangıç|salata|atıştırmalık|nargile|biralar?|şarap|kokteyl|menü|breakfast|coffee|dessert|mains?|drinks?|soup|pizza|burger|sandwich)\b/i
const NOISE =
  /^(tel|telefon|www\.|http|instagram|@|adres|açık|kapalı|wifi|kdv|fiyatlar|menu|menü|sayfa)\b/i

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

function looksLikeCategory(line: string) {
  if (line.length < 2 || line.length > 42) return false
  if (PRICE_TAIL.test(line)) return false
  if (/[.!?]{2,}/.test(line)) return false
  if (CATEGORY_HINT.test(line)) return true
  const letters = line.replace(/[^A-Za-zÀ-ÖØ-öø-ÿĞğÜüŞşİıÇç]/g, '')
  if (letters.length < 3) return false
  const upper = letters === letters.toLocaleUpperCase('tr-TR')
  return upper && line.split(' ').length <= 5
}

/**
 * Ham metni satır satır ürün / kategori taslağına çevirir.
 * pdf.duayenalper.com’daki “PDF → ayrı sorular” mantığının menü karşılığı.
 */
export function parseMenuText(raw: string): MenuItemDraft[] {
  const lines = raw
    .split(/\r?\n/)
    .map(cleanLine)
    .filter((l) => l.length > 0)
    .filter((l) => !NOISE.test(l))

  const items: MenuItemDraft[] = []
  let category = 'Genel'
  let pendingName: string | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    if (looksLikeCategory(line) && !PRICE_TAIL.test(line)) {
      category = line
      pendingName = null
      continue
    }

    if (PRICE_ONLY.test(line) && pendingName) {
      const priceMatch = line.match(/(\d{1,5}(?:[.,]\d{1,2})?)/)
      items.push({
        id: newItemId(),
        name: pendingName,
        price: priceMatch ? parsePrice(priceMatch[1]) : null,
        description: '',
        category,
        available: true,
      })
      pendingName = null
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
          description: '',
          category,
          available: true,
        })
        pendingName = null
        continue
      }
    }

    // İsim + sonraki satırda fiyat kalıbı
    const next = lines[i + 1]
    if (next && PRICE_ONLY.test(next) && line.length >= 2 && line.length <= 80) {
      pendingName = line
      continue
    }

    // Fiyatsız ama ürün gibi görünen satır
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
        available: true,
      })
    }
  }

  // Aynı isim tekrarlarını sadeleştir
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = `${item.category}::${item.name}`.toLocaleLowerCase('tr-TR')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
