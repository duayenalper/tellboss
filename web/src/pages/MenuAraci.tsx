import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FinalCta } from '../components/FinalCta'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { MenuCropper } from '../components/MenuCropper'
import { MenuGuestPreview } from '../components/MenuGuestPreview'
import { CONTACT_EMAIL } from '../data/site'
import { extractMenuFromFile } from '../lib/menuExtract'
import { fileToJpegDataUrl } from '../lib/menuImages'
import { buildMenuFile, countImages, newItemId, type MenuItemDraft } from '../lib/menuSchema'

export function MenuAraci() {
  const inputRef = useRef<HTMLInputElement>(null)
  const itemImageRef = useRef<HTMLInputElement>(null)
  const [venueName, setVenueName] = useState('')
  const [fileName, setFileName] = useState('')
  const [method, setMethod] = useState<'pdf-text' | 'ocr' | 'manual'>('manual')
  const [items, setItems] = useState<MenuItemDraft[]>([])
  const [pageDataUrls, setPageDataUrls] = useState<string[]>([])
  const [imagePool, setImagePool] = useState<string[]>([])
  const [activePage, setActivePage] = useState(0)
  const [assignItemId, setAssignItemId] = useState<string | null>(null)
  const [cropItemId, setCropItemId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [rawOpen, setRawOpen] = useState(false)
  const [rawText, setRawText] = useState('')

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category || 'Genel'))
    return [...set]
  }, [items])

  const readyItems = items.filter((i) => i.name.trim())
  const imaged = countImages(readyItems)

  async function onFile(file: File | undefined) {
    if (!file) return
    setError('')
    setBusy(true)
    setProgress('Dosya hazırlanıyor…')
    setFileName(file.name)
    setAssignItemId(null)
    setCropItemId(null)
    try {
      const result = await extractMenuFromFile(file, setProgress)
      setItems(result.items)
      setMethod(result.method)
      setRawText(result.rawText)
      setPageDataUrls(result.pageDataUrls)
      setImagePool(result.imagePool)
      setActivePage(0)
      if (result.items.length === 0) {
        setError('Ürün satırı bulunamadı. Ham metni kontrol edip elle ekleyin veya kırpın.')
      } else if (result.imagePool.length === 0 && result.pageDataUrls.length > 0) {
        setError('')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dosya okunamadı.')
      setItems([])
      setPageDataUrls([])
      setImagePool([])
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
  }

  function assignPoolImage(dataUrl: string) {
    if (!assignItemId) return
    updateItem(assignItemId, { imageDataUrl: dataUrl })
    setAssignItemId(null)
  }

  async function onExternalImage(file: File | undefined) {
    if (!file || !assignItemId) return
    const dataUrl = await fileToJpegDataUrl(file)
    updateItem(assignItemId, { imageDataUrl: dataUrl })
    setImagePool((prev) => [...prev, dataUrl])
    setAssignItemId(null)
    if (itemImageRef.current) itemImageRef.current.value = ''
  }

  function downloadJson() {
    const payload = buildMenuFile(readyItems, venueName, {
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
    const payload = buildMenuFile(readyItems, venueName, {
      fileName: fileName || 'manual',
      method,
    })
    const count = payload.categories.reduce((n, c) => n + c.items.length, 0)
    const withImg = payload.categories.reduce(
      (n, c) => n + c.items.filter((i) => i.imageDataUrl).length,
      0,
    )
    const body = [
      'TellBoss menü dosyası hazır (görselli, tıklanabilir menü).',
      '',
      `İşletme: ${payload.venueName}`,
      `Ürün: ${count} · görselli: ${withImg}`,
      `Kaynak: ${payload.source.fileName} (${payload.source.method})`,
      `Şema: ${payload.schema}`,
      '',
      'Lütfen indirdiğiniz tellboss-menu-*.json dosyasını ekleyin.',
      'PDF göndermenize gerek yok — JSON doğrudan dijital menüye yüklenir.',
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
        title="PDF’den görselli, tıklanabilir menü"
        text="Ürünleri ve görsellerini ayırır; tek TellBoss şablonunda gezinilebilir menüye çevirir. JSON indirip başvuruya ekleyin — ham PDF ile uğraşmayız."
        primaryTo="#arac"
        primaryLabel="Aracı aç"
        secondaryTo="/kayit"
        secondaryLabel="Başvuruya geç"
      />

      <section className="section" id="arac">
        <div className="container menu-tool">
          <Reveal className="section-head">
            <p className="eyebrow">Ne üretir</p>
            <h2 className="display display-lg">Ürün + görsel → tıklanır menü</h2>
            <p className="lede">
              PDF’deki gömülü fotoğraflar ürünlerle eşlenir; eksik kalanları sayfadan kırparak veya galeriden
              bağlarsınız. Sağda misafirin göreceği Standart şablon canlıdır.
            </p>
          </Reveal>

          <div className="menu-tool__steps">
            <div>
              <strong>01</strong>
              <p>PDF / fotoğraf yükle</p>
            </div>
            <div>
              <strong>02</strong>
              <p>Ürün + görsel eşle</p>
            </div>
            <div>
              <strong>03</strong>
              <p>Önizle → JSON ilet</p>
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
                {busy ? progress || 'İşleniyor…' : 'Menü PDF veya fotoğraf bırakın / seçin'}
              </p>
              <p className="menu-tool__drop-hint">
                Gömülü ürün görselleri otomatik çıkarılır. Telefonda kamera veya galeri.
              </p>
              {fileName ? <p className="menu-tool__file">{fileName}</p> : null}
            </div>

            {error ? <p className="menu-tool__error">{error}</p> : null}
          </div>

          {items.length > 0 || pageDataUrls.length > 0 ? (
            <div className="menu-tool__workspace">
              <div className="menu-tool__editor">
                <div className="menu-tool__toolbar">
                  <p>
                    <strong>{readyItems.length}</strong> ürün · <strong>{imaged}</strong> görselli ·{' '}
                    {method === 'pdf-text' ? 'PDF metin' : method === 'ocr' ? 'OCR' : 'Elle'}
                  </p>
                  <div className="menu-tool__actions">
                    <button type="button" className="btn btn--ghost" onClick={addItem}>
                      Ürün ekle
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setRawOpen((v) => !v)}>
                      {rawOpen ? 'Ham metni gizle' : 'Ham metin'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={downloadJson}
                      disabled={!readyItems.length}
                    >
                      JSON indir
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={mailReady}
                      disabled={!readyItems.length}
                    >
                      Mail taslağı
                    </button>
                  </div>
                </div>

                {rawOpen && rawText ? <pre className="menu-tool__raw">{rawText}</pre> : null}

                {imagePool.length > 0 ? (
                  <div className="menu-tool__pool">
                    <div className="menu-tool__pool-head">
                      <strong>PDF görselleri</strong>
                      <span>
                        {assignItemId
                          ? 'Bir görsele tıklayın — seçili ürüne bağlanır'
                          : 'Önce üründe “Görsel bağla”, sonra buradan seçin'}
                      </span>
                    </div>
                    <div className="menu-tool__pool-grid">
                      {imagePool.map((src, i) => (
                        <button
                          key={`${i}-${src.slice(-24)}`}
                          type="button"
                          className={`menu-tool__pool-item ${assignItemId ? 'is-pick' : ''}`}
                          onClick={() => assignPoolImage(src)}
                          disabled={!assignItemId}
                        >
                          <img src={src} alt={`Görsel ${i + 1}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {pageDataUrls.length > 0 ? (
                  <div className="menu-tool__pages">
                    <div className="menu-tool__pool-head">
                      <strong>Sayfadan kırp</strong>
                      <span>Ürün fotoğrafı ayrı değilse menü sayfasından seçin</span>
                    </div>
                    <div className="menu-tool__page-tabs">
                      {pageDataUrls.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          className={i === activePage ? 'is-on' : ''}
                          onClick={() => setActivePage(i)}
                        >
                          Sayfa {i + 1}
                        </button>
                      ))}
                    </div>
                    {cropItemId ? (
                      <MenuCropper
                        pageDataUrl={pageDataUrls[activePage]}
                        onCancel={() => setCropItemId(null)}
                        onCrop={(dataUrl) => {
                          updateItem(cropItemId, { imageDataUrl: dataUrl })
                          setImagePool((prev) => [...prev, dataUrl])
                          setCropItemId(null)
                        }}
                      />
                    ) : (
                      <img
                        className="menu-tool__page-preview"
                        src={pageDataUrls[activePage]}
                        alt={`Sayfa ${activePage + 1}`}
                      />
                    )}
                  </div>
                ) : null}

                <ul className="menu-tool__list">
                  {items.map((item) => (
                    <li key={item.id} className="menu-tool__row menu-tool__row--media">
                      <button
                        type="button"
                        className={`menu-tool__thumb ${assignItemId === item.id ? 'is-active' : ''}`}
                        onClick={() => setAssignItemId((id) => (id === item.id ? null : item.id))}
                        title="Görsel bağla"
                      >
                        {item.imageDataUrl ? (
                          <img src={item.imageDataUrl} alt="" />
                        ) : (
                          <span>+</span>
                        )}
                      </button>
                      <div className="menu-tool__fields">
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
                      </div>
                      <div className="menu-tool__row-actions">
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => {
                            setAssignItemId(item.id)
                            setCropItemId(item.id)
                          }}
                          disabled={!pageDataUrls.length}
                        >
                          Kırp
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => {
                            setAssignItemId(item.id)
                            itemImageRef.current?.click()
                          }}
                        >
                          Yükle
                        </button>
                        <button
                          type="button"
                          className="menu-tool__remove"
                          aria-label="Ürünü çıkar"
                          onClick={() => removeItem(item.id)}
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <input
                  ref={itemImageRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  onChange={(e) => void onExternalImage(e.target.files?.[0])}
                />

                <p className="menu-tool__next">
                  Sağdaki önizleme misafir menüsüdür. JSON’u indirip{' '}
                  <Link to="/kayit">Standart başvurusuna</Link> ekleyin.
                </p>
              </div>

              <aside className="menu-tool__preview-pane">
                <p className="eyebrow">Misafir önizleme</p>
                <MenuGuestPreview venueName={venueName} items={items} />
              </aside>
            </div>
          ) : (
            <p className="menu-tool__empty">
              Henüz ürün yok. Menü PDF’i yükleyin — ürün satırları ve görseller ayrılır. İsterseniz{' '}
              <button type="button" className="text-link-btn" onClick={addItem}>
                boş satır
              </button>{' '}
              da ekleyebilirsiniz.
            </p>
          )}
        </div>
      </section>

      <FinalCta
        title="Görselli menü hazırsa başvurun"
        text="Üyelik yok. JSON’u ekleyin; tek şablonda işletmenizin tıklanabilir menüsü oluşur."
      />
    </>
  )
}

function slugify(value: string) {
  return (
    value
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'isletme'
  )
}
