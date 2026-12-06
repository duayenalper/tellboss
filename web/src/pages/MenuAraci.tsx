import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL } from '../data/site'
import { extractMenuFromFile } from '../lib/menuExtract'
import { buildMenuFile, newItemId, type MenuItemDraft } from '../lib/menuSchema'

export function MenuAraci() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [venueName, setVenueName] = useState('')
  const [fileName, setFileName] = useState('')
  const [method, setMethod] = useState<'pdf-text' | 'ocr' | 'manual'>('manual')
  const [items, setItems] = useState<MenuItemDraft[]>([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [rawOpen, setRawOpen] = useState(false)
  const [rawText, setRawText] = useState('')

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category || 'Genel'))
    return [...set]
  }, [items])

  async function onFile(file: File | undefined) {
    if (!file) return
    setError('')
    setBusy(true)
    setProgress('Dosya hazırlanıyor…')
    setFileName(file.name)
    try {
      const result = await extractMenuFromFile(file, setProgress)
      setItems(result.items)
      setMethod(result.method)
      setRawText(result.rawText)
      if (result.items.length === 0) {
        setError('Ürün satırı bulunamadı. Ham metni kontrol edip elle ekleyin.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dosya okunamadı.')
      setItems([])
    } finally {
      setBusy(false)
      setProgress('')
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function updateItem(id: string, patch: Partial<MenuItemDraft>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        id: newItemId(),
        name: '',
        price: null,
        description: '',
        category: categories[0] ?? 'Genel',
        available: true,
      },
    ])
    setMethod((m) => (m === 'manual' ? m : m))
  }

  function downloadJson() {
    const payload = buildMenuFile(items.filter((i) => i.name.trim()), venueName, {
      fileName: fileName || 'manual',
      method,
    })
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tellboss-menu-${slugify(venueName || 'isletme')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function mailReady() {
    const payload = buildMenuFile(items.filter((i) => i.name.trim()), venueName, {
      fileName: fileName || 'manual',
      method,
    })
    const count = payload.categories.reduce((n, c) => n + c.items.length, 0)
    const body = [
      'TellBoss menü dosyası hazır.',
      '',
      `İşletme: ${payload.venueName}`,
      `Ürün sayısı: ${count}`,
      `Kaynak: ${payload.source.fileName} (${payload.source.method})`,
      `Şema: ${payload.schema}`,
      '',
      'Lütfen indirdiğiniz tellboss-menu-*.json dosyasını bu e-postaya ekleyin.',
      'PDF göndermenize gerek yok — JSON doğrudan sisteme yüklenir.',
    ].join('\n')

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `TellBoss menü JSON — ${payload.venueName}`,
    )}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <Seo title="Menü dijitalleştirici" />
      <PageHero
        eyebrow="Standart araç"
        title="Menüyü PDF’den ürün listesine çevirin"
        text="pdf.duayenalper.com’daki soru ayırma mantığının menü hali. Yükleyin, satırları düzenleyin, tellboss-menu JSON indirip başvuruya ekleyin — ham PDF ile uğraşmayız."
        primaryTo="#arac"
        primaryLabel="Aracı aç"
        secondaryTo="/kayit"
        secondaryLabel="Başvuruya geç"
      />

      <section className="section" id="arac">
        <div className="container menu-tool">
          <Reveal className="section-head">
            <p className="eyebrow">Nasıl çalışır</p>
            <h2 className="display display-lg">Tek kalıp. Sizin menünüz.</h2>
            <p className="lede">
              Telefon veya bilgisayardan PDF / fotoğraf yükleyin. Metinli PDF’de satırlar ayrılır; taranmış
              menüde OCR devreye girer. Çıktı: sisteme yüklenebilir JSON.
            </p>
          </Reveal>

          <div className="menu-tool__steps">
            <div>
              <strong>01</strong>
              <p>Menü PDF veya fotoğraf</p>
            </div>
            <div>
              <strong>02</strong>
              <p>Ürünleri tek tek düzelt</p>
            </div>
            <div>
              <strong>03</strong>
              <p>JSON indir → mail ekle</p>
            </div>
          </div>

          <div className="menu-tool__panel">
            <label className="menu-tool__venue">
              İşletme adı
              <input
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="Örn. Köşe Kahve"
                autoComplete="organization"
              />
            </label>

            <div
              className={`menu-tool__drop ${busy ? 'is-busy' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                void onFile(e.dataTransfer.files?.[0])
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp,image/*"
                capture="environment"
                disabled={busy}
                onChange={(e) => void onFile(e.target.files?.[0])}
              />
              <p className="menu-tool__drop-title">
                {busy ? progress || 'İşleniyor…' : 'PDF veya menü fotoğrafı bırakın / seçin'}
              </p>
              <p className="menu-tool__drop-hint">
                Telefonda kamera veya galeri. Ana ekrana ekleyerek uygulama gibi kullanabilirsiniz.
              </p>
              {fileName ? <p className="menu-tool__file">{fileName}</p> : null}
            </div>

            {error ? <p className="menu-tool__error">{error}</p> : null}

            {items.length > 0 ? (
              <>
                <div className="menu-tool__toolbar">
                  <p>
                    <strong>{items.length}</strong> ürün · yöntem:{' '}
                    {method === 'pdf-text' ? 'PDF metin' : method === 'ocr' ? 'OCR' : 'Elle'}
                  </p>
                  <div className="menu-tool__actions">
                    <button type="button" className="btn btn--ghost" onClick={addItem}>
                      Ürün ekle
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setRawOpen((v) => !v)}>
                      {rawOpen ? 'Ham metni gizle' : 'Ham metni göster'}
                    </button>
                    <button type="button" className="btn btn--primary" onClick={downloadJson}>
                      JSON indir
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={mailReady}>
                      Mail taslağı
                    </button>
                  </div>
                </div>

                {rawOpen && rawText ? (
                  <pre className="menu-tool__raw">{rawText}</pre>
                ) : null}

                <ul className="menu-tool__list">
                  {items.map((item) => (
                    <li key={item.id} className="menu-tool__row">
                      <input
                        aria-label="Ürün adı"
                        value={item.name}
                        placeholder="Ürün adı"
                        onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      />
                      <input
                        aria-label="Kategori"
                        value={item.category}
                        placeholder="Kategori"
                        onChange={(e) => updateItem(item.id, { category: e.target.value })}
                      />
                      <input
                        aria-label="Fiyat"
                        inputMode="decimal"
                        value={item.price ?? ''}
                        placeholder="Fiyat"
                        onChange={(e) => {
                          const v = e.target.value.trim()
                          if (!v) {
                            updateItem(item.id, { price: null })
                            return
                          }
                          const n = Number.parseFloat(v.replace(',', '.'))
                          updateItem(item.id, { price: Number.isFinite(n) ? n : null })
                        }}
                      />
                      <input
                        aria-label="Açıklama"
                        value={item.description}
                        placeholder="Açıklama (opsiyonel)"
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      />
                      <button
                        type="button"
                        className="menu-tool__remove"
                        aria-label="Ürünü çıkar"
                        onClick={() => removeItem(item.id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="menu-tool__next">
                  JSON’u indirin, ardından <Link to="/kayit">Standart başvurusuna</Link> geçin ve dosyayı
                  mailinize ekleyin. Ham menü PDF’i göndermeniz gerekmez.
                </p>
              </>
            ) : (
              <p className="menu-tool__empty">
                Henüz ürün yok. Örnek: menü fotoğrafı çekin veya PDF yükleyin. İsterseniz{' '}
                <button type="button" className="text-link-btn" onClick={addItem}>
                  boş satır ekleyip
                </button>{' '}
                elle de doldurabilirsiniz.
              </p>
            )}
          </div>
        </div>
      </section>

      <FinalCta
        title="JSON hazırsa başvurun"
        text="Üyelik yok. Menü dosyasını ekleyin; Standart şablona işletmenizin markasıyla oturturuz."
      />
    </>
  )
}

function slugify(value: string) {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'isletme'
}
