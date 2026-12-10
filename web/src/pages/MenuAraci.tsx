import { useEffect, useMemo, useRef, useState } from 'react'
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
import { packMenuFile, menuPackageFileName } from '../lib/menuPackage'
import {
  buildMenuFile,
  countImages,
  countMenuItems,
  newItemId,
  type MenuItemDraft,
} from '../lib/menuSchema'

type Phase = 'idle' | 'digitizing' | 'ready'

/** Keep the typed decimal separator while editing; commit a nonnegative number. */
function PriceInput({ price, onPriceChange }: { price: number | null; onPriceChange: (value: number | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return <input
    aria-label="Fiyat"
    inputMode="decimal"
    value={draft ?? price ?? ''}
    placeholder="Fiyat"
    onBlur={() => setDraft(null)}
    onChange={(e) => {
      const raw = e.target.value.trim()
      const numeric = Number(raw.replace(',', '.'))
      if (raw && /^\d+(?:[.,]\d{0,2})?$/.test(raw) && Number.isFinite(numeric) && numeric >= 0) {
        setDraft(raw)
        onPriceChange(numeric)
      } else {
        setDraft('')
        onPriceChange(null)
      }
    }}
  />
}

export function MenuAraci() {
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const itemImageRef = useRef<HTMLInputElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [venueName, setVenueName] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [city, setCity] = useState('')
  const [fileName, setFileName] = useState('')
  const [sourceKind, setSourceKind] = useState<'pdf' | 'photo' | 'manual'>('manual')
  const [method, setMethod] = useState<'pdf-text' | 'ocr' | 'manual'>('manual')
  const [items, setItems] = useState<MenuItemDraft[]>([])
  const [pageDataUrls, setPageDataUrls] = useState<string[]>([])
  const [imagePool, setImagePool] = useState<string[]>([])
  const [activePage, setActivePage] = useState(0)
  const [assignItemId, setAssignItemId] = useState<string | null>(null)
  const [cropItemId, setCropItemId] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [packageReady, setPackageReady] = useState(false)
  const [shareSupported, setShareSupported] = useState(false)

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category || 'Genel'))
    return [...set]
  }, [items])

  const readyItems = items.filter((i) => i.name.trim())
  const imaged = countImages(readyItems)

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 5500)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    setShareSupported(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  async function onFile(file: File | undefined, kindHint?: 'pdf' | 'photo') {
    if (!file) return
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    const kind = kindHint ?? (isPdf ? 'pdf' : 'photo')
    setError('')
    setPackageReady(false)
    setPhase('digitizing')
    setProgress(
      kind === 'pdf' ? 'PDF dijital menüye dönüştürülüyor…' : 'Menü fotoğrafı dijital hale getiriliyor…',
    )
    setFileName(file.name)
    setSourceKind(kind)
    setAssignItemId(null)
    setCropItemId(null)
    try {
      const result = await extractMenuFromFile(file, setProgress)
      setItems(result.items)
      setMethod(result.method)
      setPageDataUrls(result.pageDataUrls)
      setImagePool(result.imagePool)
      setActivePage(0)
      setPhase('ready')
      setToast(
        result.items.length
          ? `Dijital menü hazır: ${result.items.length} ürün, kategorilere ayrıldı. Solda kaynak, sağda kart menü.`
          : 'Metin bulundu ama ürün ayrılmadı — satırları elle tamamlayın.',
      )
      if (result.items.length === 0) {
        setError('Ürün satırı bulunamadı. Ham eşlemeyi kırparak veya elle tamamlayın.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dosya okunamadı.')
      setItems([])
      setPageDataUrls([])
      setImagePool([])
      setPhase('idle')
    } finally {
      setProgress('')
      if (pdfInputRef.current) pdfInputRef.current.value = ''
      if (photoInputRef.current) photoInputRef.current.value = ''
    }
  }

  function updateItem(id: string, patch: Partial<MenuItemDraft>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    setPackageReady(false)
  }

  function updateGroupTranslation(item: MenuItemDraft, field: 'categoryEn' | 'subcategoryEn', value: string) {
    setItems(prev => prev.map(row => row.category.trim() === item.category.trim() &&
      (field === 'categoryEn' || row.subcategory.trim() === item.subcategory.trim()) ? { ...row, [field]: value } : row))
    setPackageReady(false)
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setPackageReady(false)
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
        subcategory: '',
        available: true,
      },
    ])
    setPhase((p) => (p === 'idle' ? 'ready' : p))
    setPackageReady(false)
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

  function buildPayload() {
    return buildMenuFile(readyItems, venueName || 'İsimsiz işletme', {
      fileName: fileName || 'manual',
      method,
    })
  }

  function makeMenuPackageBlob() {
    const packet = packMenuFile(buildPayload())
    return {
      blob: new Blob([JSON.stringify(packet)], { type: 'application/octet-stream' }),
      name: menuPackageFileName(venueName || 'isletme'),
    }
  }

  async function downloadMenuPackage() {
    if (!readyItems.length) return
    if (!venueName.trim()) {
      setError('İndirmeden önce işletme adını yazın — başvuru paketine işlenir.')
      return
    }
    const { blob, name } = makeMenuPackageBlob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setPackageReady(true)
    setToast('Menü indirildi. Bu dosyayı bize mail ile gönderin; sisteme biz ekleriz.')
  }

  async function shareMenuPackage() {
    if (!readyItems.length) return
    if (!venueName.trim()) {
      setError('Paylaşmadan önce işletme adını yazın — başvuru paketine işlenir.')
      return
    }
    const { blob, name } = makeMenuPackageBlob()
    const file = new File([blob], name, { type: 'application/octet-stream' })
    if (!navigator.canShare?.({ files: [file] })) {
      setToast('Bu tarayıcı paylaşımı desteklemiyor. Menüyü indirip mailinize ekleyin.')
      await downloadMenuPackage()
      return
    }
    try {
      await navigator.share({
        files: [file],
        title: 'TellBoss menü',
        text: 'Dijital menü dosyası — TellBoss başvurusu için.',
      })
      setPackageReady(true)
      setToast('Paylaşım açıldı. Gmail seçip dosyayı bize iletebilirsiniz.')
    } catch {
      // user cancelled
    }
  }

  function openApplicationMail() {
    const payload = buildPayload()
    const count = countMenuItems(payload)
    const withImg = countImages(readyItems)
    const body = [
      'TellBoss Standart (ücretsiz menü) başvurusu',
      '',
      `İşletme: ${venueName || '—'}`,
      `Yetkili: ${contactName || '—'}`,
      `E-posta: ${contactEmail || '—'}`,
      `Telefon: ${contactPhone || '—'}`,
      `Şehir: ${city || '—'}`,
      '',
      `Menü: ${count} ürün · ${withImg} görselli`,
      `Kaynak: ${fileName || '—'}`,
      '',
      'Lütfen indirdiğiniz menü dosyasını (tellboss-menu-*.menu) bu mailin eki olarak ekleyin.',
      'Ham PDF göndermenize gerek yok — önizlemeyi sitede zaten gördünüz.',
      '',
      'Not: Mail eki tarayıcıdan otomatik eklenmez; indirdiğiniz dosyayı eklerden seçmeniz gerekir.',
    ].join('\n')

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `TellBoss menü — ${venueName || contactName || 'başvuru'}`,
    )}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <Seo title="Menü dijitalleştirici" />
      <PageHero
        eyebrow="Herkese ücretsiz"
        title="Menüyü dijitale çevirin"
        text="PDF’yi kart menüye dönüştürün — ücretsiz Standart kanca. Sonra Plus’ta sipariş / oda istekleri, Premium’da portal + oda servisi."
        primaryTo="#arac"
        primaryLabel="PDF yükle"
        secondaryTo="/fiyatlandirma"
        secondaryLabel="Paketler"
      />

      {toast ? (
        <div className="menu-toast" role="status">
          {toast}
        </div>
      ) : null}

      {phase === 'digitizing' ? (
        <div className="menu-digitize" role="alertdialog" aria-busy="true" aria-label="Dijitalleştirme">
          <div className="menu-digitize__card">
            <div className="menu-digitize__pulse" aria-hidden="true" />
            <p className="eyebrow">Dijitalleştiriliyor</p>
            <h2 className="display display-lg">
              {sourceKind === 'pdf' ? 'PDF dijital menüye dönüşüyor' : 'Menü dijital hale geliyor'}
            </h2>
            <p className="lede">{progress || 'Ürünler ve görseller ayrılıyor…'}</p>
            <div className="menu-digitize__form">
              <p className="menu-digitize__form-title">Bu sırada başvuru bilgilerinizi doldurun</p>
              <label>
                İşletme adı
                <input value={venueName} onChange={(e) => setVenueName(e.target.value)} placeholder="Köşe Kahve" />
              </label>
              <label>
                Yetkili
                <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Ad Soyad" />
              </label>
              <label>
                E-posta
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="isletme@mail.com"
                />
              </label>
              <label>
                Telefon
                <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="05…" />
              </label>
              <label>
                Şehir
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="İstanbul" />
              </label>
              <p className="menu-digitize__note">
                İşlem bitince menüyü indirip bize mail atın. Önizlemeyi bu ekranda görürsünüz; ham PDF gerekmez.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <section className="section" id="arac">
        <div className="container menu-tool">
          <Reveal className="section-head">
            <p className="eyebrow">Akış</p>
            <h2 className="display display-lg">Yükle → gör → indir → bize gönder</h2>
            <p className="lede">
              Burada önizlersiniz; canlı QR yayınını bu sürümde TellBoss kurar. Self-serve yayın paneli yok —
              indirdiğiniz dosyayı açmanız gerekmez.
            </p>
          </Reveal>

          <div className="menu-tool__boundary" role="note">
            <strong>Yayın sınırı</strong>
            <p>
              Araç dijitalleştirir ve önizletir. Canlı menü-only QR veya Plus/Premium paneller başvuru sonrası
              birlikte açılır.
            </p>
          </div>

          <div className="menu-tool__steps">
            <div>
              <strong>01</strong>
              <p>PDF yükle — dijitalleşsin</p>
            </div>
            <div>
              <strong>02</strong>
              <p>Önizlemeyi kontrol et</p>
            </div>
            <div>
              <strong>03</strong>
              <p>İndir → mail at → biz yayınlarız</p>
            </div>
          </div>

          <div className="menu-tool__panel">
            {phase !== 'digitizing' ? (
              <>
                <div className="menu-tool__lead-grid">
                  <label className="menu-tool__venue">
                    İşletme adı
                    <input
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder="Örn. Köşe Kahve"
                      autoComplete="organization"
                    />
                  </label>
                  <label className="menu-tool__venue">
                    Yetkili
                    <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Ad Soyad" />
                  </label>
                  <label className="menu-tool__venue">
                    E-posta
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="isletme@mail.com"
                    />
                  </label>
                  <label className="menu-tool__venue">
                    Telefon
                    <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                  </label>
                </div>

                <div
                  className="menu-tool__drop menu-tool__drop--split"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const f = e.dataTransfer.files?.[0]
                    if (!f) return
                    const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
                    void onFile(f, isPdf ? 'pdf' : 'photo')
                  }}
                >
                  <p className="menu-tool__drop-title">Menü kaynağını seçin</p>
                  <p className="menu-tool__drop-hint">
                    PDF dosyası önerilir. Telefonda da dosyalardan PDF seçebilirsiniz — kamera zorunlu değil.
                  </p>
                  <div className="menu-tool__upload-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => pdfInputRef.current?.click()}
                    >
                      PDF yükle
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => photoInputRef.current?.click()}
                    >
                      Fotoğraf / kamera
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => {
                        setPhase('ready')
                        setSourceKind('manual')
                        setMethod('manual')
                        setFileName('')
                        setPageDataUrls([])
                        setImagePool([])
                        setItems([
                          {
                            id: newItemId(),
                            name: 'Americano',
                            price: 85,
                            description: 'Çift shot espresso',
                            category: 'Kahveler',
                            subcategory: 'Espresso',
                            available: true,
                          },
                          {
                            id: newItemId(),
                            name: 'Latte',
                            price: 110,
                            description: 'Süt köpüğü ile',
                            category: 'Kahveler',
                            subcategory: 'Sütlü',
                            available: true,
                          },
                          {
                            id: newItemId(),
                            name: 'Cappuccino',
                            price: 115,
                            description: '',
                            category: 'Kahveler',
                            subcategory: 'Sütlü',
                            available: true,
                          },
                          {
                            id: newItemId(),
                            name: 'Cheesecake',
                            price: 160,
                            description: 'Frambuaz',
                            category: 'Tatlılar',
                            subcategory: 'Klasik',
                            available: true,
                          },
                          {
                            id: newItemId(),
                            name: 'Sufle',
                            price: 145,
                            description: 'Sıcak çikolata',
                            category: 'Tatlılar',
                            subcategory: 'Klasik',
                            available: true,
                          },
                        ])
                        setVenueName((v) => v || 'Köşe Kahve')
                        setToast('Örnek menü yüklendi — kategori / alt kategori / kart düzenini inceleyin.')
                      }}
                    >
                      Örnek menü
                    </button>
                  </div>
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    hidden
                    onChange={(e) => void onFile(e.target.files?.[0], 'pdf')}
                  />
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    hidden
                    onChange={(e) => void onFile(e.target.files?.[0], 'photo')}
                  />
                  {fileName ? (
                    <p className="menu-tool__file">
                      Seçilen: {fileName}
                      {sourceKind === 'pdf' ? ' · PDF' : sourceKind === 'photo' ? ' · Fotoğraf' : ''}
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}

            {error ? <p className="menu-tool__error">{error}</p> : null}
          </div>

          {phase === 'ready' ? (
            <>
              {pageDataUrls.length > 0 ? (
                <div className="menu-transform">
                  <Reveal className="section-head">
                    <p className="eyebrow">Dönüşüm</p>
                    <h2 className="display display-lg">PDF’den dijital menüye</h2>
                    <p className="lede">
                      Solda kaynak, sağda kategori → alt kategori → ürün kartları. Misafir menüsü sticky
                      kategoriler ve ayrıntı paneli ile gezinir.
                    </p>
                  </Reveal>
                  <div className="menu-transform__grid">
                    <div className="menu-transform__pane">
                      <p className="menu-transform__label">
                        {sourceKind === 'pdf' ? 'Yüklenen PDF' : 'Yüklenen görsel'}
                      </p>
                      <div className="menu-transform__page-tabs">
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
                      <img
                        className="menu-transform__source"
                        src={pageDataUrls[activePage]}
                        alt={`Kaynak sayfa ${activePage + 1}`}
                      />
                    </div>
                    <div className="menu-transform__arrow" aria-hidden="true">
                      →
                    </div>
                    <div className="menu-transform__pane">
                      <p className="menu-transform__label">Dijital menü (tıklayın)</p>
                      <MenuGuestPreview venueName={venueName} items={items} />
                    </div>
                  </div>
                </div>
              ) : null}

            <div className="menu-tool__workspace">
              <div className="menu-tool__editor">
                <div className="menu-tool__toolbar">
                  <p>
                    <strong>{readyItems.length}</strong> ürün · <strong>{imaged}</strong> görsel eşli
                  </p>
                  <div className="menu-tool__actions">
                    <button type="button" className="btn btn--ghost" onClick={addItem}>
                      Ürün ekle
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => void downloadMenuPackage()}
                      disabled={!readyItems.length}
                    >
                      Menüyü indir
                    </button>
                    {shareSupported ? (
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => void shareMenuPackage()}
                        disabled={!readyItems.length}
                      >
                        Paylaş / mail’e gönder
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={openApplicationMail}
                      disabled={!readyItems.length}
                    >
                      Bize mail aç
                    </button>
                  </div>
                </div>

                <p className="menu-tool__lock-note">
                  Menünün görünümünü sağdaki önizlemede kontrol edin. İndirdiğiniz dosyayı açmanız gerekmez — bize
                  mail atın, sisteme biz ekleriz. Mail eki otomatik eklenmez; indirdiğiniz dosyayı eklerden seçin
                  {shareSupported ? ' (veya Paylaş ile Gmail deneyin)' : ''}.
                </p>

                {packageReady ? (
                  <p className="menu-tool__next">
                    Menü indirildi.{' '}
                    <button type="button" className="text-link-btn" onClick={openApplicationMail}>
                      Maili açın
                    </button>{' '}
                    ve indirdiğiniz dosyayı ekleyin.
                  </p>
                ) : null}

                {imagePool.length > 0 ? (
                  <div className="menu-tool__pool">
                    <div className="menu-tool__pool-head">
                      <strong>PDF görselleri</strong>
                      <span>
                        {assignItemId
                          ? 'Doğru ürüne bağlamak için görsele tıklayın'
                          : 'Önce üründe + / Görsel bağla'}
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
                      <span>Eşleşme kaçtıysa ürün fotoğrafını seçin</span>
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
                        {item.imageDataUrl ? <img src={item.imageDataUrl} alt="" /> : <span>+</span>}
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
                          aria-label="Alt kategori"
                          value={item.subcategory ?? ''}
                          placeholder="Alt kategori"
                          onChange={(e) => updateItem(item.id, { subcategory: e.target.value })}
                        />
                        <PriceInput price={item.price} onPriceChange={(price) => updateItem(item.id, { price })} />
                        <input
                          aria-label="Açıklama"
                          value={item.description}
                          placeholder="Açıklama"
                          onChange={(e) => updateItem(item.id, { description: e.target.value })}
                          className="menu-tool__desc"
                        />
                        <details className="menu-tool__translations">
                          <summary>İngilizce çeviriler (isteğe bağlı)</summary>
                          <div>
                            <input aria-label="İngilizce kategori" placeholder="Category (EN)" maxLength={120} value={item.categoryEn ?? ''} onChange={e => updateGroupTranslation(item, 'categoryEn', e.target.value)} />
                            <input aria-label="İngilizce alt kategori" placeholder="Subcategory (EN)" maxLength={120} value={item.subcategoryEn ?? ''} onChange={e => updateGroupTranslation(item, 'subcategoryEn', e.target.value)} />
                            <input aria-label="İngilizce ürün adı" placeholder="Product (EN)" maxLength={200} value={item.nameEn ?? ''} onChange={e => updateItem(item.id, { nameEn: e.target.value })} />
                            <input aria-label="İngilizce açıklama" placeholder="Description (EN)" maxLength={2000} value={item.descriptionEn ?? ''} onChange={e => updateItem(item.id, { descriptionEn: e.target.value })} />
                          </div>
                        </details>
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
                  Beğendiyseniz menüyü indirin ve bize mail atın. İsterseniz{' '}
                  <Link to="/kayit">başvuru formundan</Link> da ilerleyin.
                </p>
              </div>

              {pageDataUrls.length === 0 ? (
                <aside className="menu-tool__preview-pane">
                  <p className="eyebrow">Menü nasıl görünüyor</p>
                  <MenuGuestPreview venueName={venueName} items={items} />
                </aside>
              ) : (
                <aside className="menu-tool__preview-pane menu-tool__preview-pane--note">
                  <p className="eyebrow">Düzenleme</p>
                  <p className="lede" style={{ margin: 0 }}>
                    Üstteki karşılaştırma dönüşümü gösterir. Ürün satırlarını burada düzeltin; görsel bağlamak için
                    küçük karelere veya “Kırp”a basın.
                  </p>
                </aside>
              )}
            </div>
            </>
          ) : null}
        </div>
      </section>

      <FinalCta
        title="Menüyü indirip bize gönderin"
        text="Önizlemeyi burada gördünüz. Dosyayı indirin, mailinize ekleyin — canlı yayını TellBoss kurar."
        primaryTo="/kayit"
        primaryLabel="Standart başvur"
        secondaryTo="/giris?paket=plus"
        secondaryLabel="Plus başvur"
      />
    </>
  )
}
