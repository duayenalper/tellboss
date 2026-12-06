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
import { sealMenuFile, sealedFileName } from '../lib/menuSeal'
import { buildMenuFile, countImages, newItemId, type MenuItemDraft } from '../lib/menuSchema'

type Phase = 'idle' | 'digitizing' | 'ready'

export function MenuAraci() {
  const inputRef = useRef<HTMLInputElement>(null)
  const itemImageRef = useRef<HTMLInputElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [venueName, setVenueName] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [city, setCity] = useState('')
  const [fileName, setFileName] = useState('')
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
  const [sealedReady, setSealedReady] = useState(false)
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

  async function onFile(file: File | undefined) {
    if (!file) return
    setError('')
    setSealedReady(false)
    setPhase('digitizing')
    setProgress('Menü dijital hale getiriliyor…')
    setFileName(file.name)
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
          ? `Dijital menü hazır: ${result.items.length} ürün, ${countImages(result.items)} görsel eşlendi.`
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
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function updateItem(id: string, patch: Partial<MenuItemDraft>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    setSealedReady(false)
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setSealedReady(false)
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
    setPhase((p) => (p === 'idle' ? 'ready' : p))
    setSealedReady(false)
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

  async function makeSealedBlob() {
    const sealed = await sealMenuFile(buildPayload())
    const text = JSON.stringify(sealed, null, 2)
    return {
      sealed,
      blob: new Blob([text], { type: 'application/octet-stream' }),
      name: sealedFileName(venueName || 'isletme'),
    }
  }

  async function downloadSealed() {
    if (!readyItems.length) return
    if (!venueName.trim()) {
      setError('İndirmeden önce işletme adını yazın — başvuru paketine işlenir.')
      return
    }
    const { blob, name } = await makeSealedBlob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setSealedReady(true)
    setToast('Şifreli menü dosyası indirildi. Bunu başvuru mailine ekleyin — yalnızca TellBoss açabilir.')
  }

  async function shareSealed() {
    if (!readyItems.length) return
    const { blob, name } = await makeSealedBlob()
    const file = new File([blob], name, { type: 'application/octet-stream' })
    if (!navigator.canShare?.({ files: [file] })) {
      setToast('Bu tarayıcı dosya paylaşımını desteklemiyor. İndirip mailinize ekleyin.')
      await downloadSealed()
      return
    }
    try {
      await navigator.share({
        files: [file],
        title: 'TellBoss menü paketi',
        text: 'Şifreli tellboss-menu dosyası — yalnızca TellBoss açabilir.',
      })
      setSealedReady(true)
      setToast('Dosya paylaşım sayfasına gönderildi. Gmail seçerseniz ek olarak gidebilir.')
    } catch {
      // user cancelled
    }
  }

  function openApplicationMail() {
    const payload = buildPayload()
    const count = payload.categories.reduce((n, c) => n + c.items.length, 0)
    const withImg = countImages(readyItems)
    const body = [
      'TellBoss Standart başvurusu — şifreli menü paketi',
      '',
      `İşletme: ${venueName || '—'}`,
      `Yetkili: ${contactName || '—'}`,
      `E-posta: ${contactEmail || '—'}`,
      `Telefon: ${contactPhone || '—'}`,
      `Şehir: ${city || '—'}`,
      '',
      `Menü: ${count} ürün · ${withImg} görselli`,
      `Kaynak dosya: ${fileName || '—'}`,
      '',
      'EK: tellboss-menu-*.tbmenu (şifreli — yalnızca TellBoss açar)',
      'Lütfen indirdiğiniz .tbmenu dosyasını bu mailin eki olarak ekleyin.',
      'Ham PDF göndermenize gerek yok.',
      '',
      'Not: mailto eki tarayıcıdan otomatik ekleyemez; dosyayı eklerden seçmeniz gerekir.',
    ].join('\n')

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `TellBoss menü paketi — ${venueName || contactName || 'başvuru'}`,
    )}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <Seo title="Menü dijitalleştirici" />
      <PageHero
        eyebrow="Standart araç"
        title="PDF’yi görselli dijital menüye çevirin"
        text="Yükleyin; yazı ile görsel eşlenir, tıklanabilir menü oluşur. İndirdiğiniz paket şifrelidir — yalnızca TellBoss açar; bedava genel araç değildir."
        primaryTo="#arac"
        primaryLabel="Menüyü yükle"
        secondaryTo="/kayit"
        secondaryLabel="Başvuru"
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
            <h2 className="display display-lg">Menü PDF’den dijital hale geliyor</h2>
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
                İşlem bitince şifreli menü dosyasını indirip başvuru mailine ekleyeceksiniz. Ham PDF gerekmez.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <section className="section" id="arac">
        <div className="container menu-tool">
          <Reveal className="section-head">
            <p className="eyebrow">Akış</p>
            <h2 className="display display-lg">Yükle → dijitalleşsin → şifreli paket</h2>
            <p className="lede">
              Hangi yazının hangi görsele ait olduğu konumla eşlenir. Siz yalnızca sonucu kontrol edip TellBoss’a
              iletirsiniz.
            </p>
          </Reveal>

          <div className="menu-tool__steps">
            <div>
              <strong>01</strong>
              <p>PDF yükle — dijitalleştirme ekranı</p>
            </div>
            <div>
              <strong>02</strong>
              <p>Başvuru bilgisi + görsel kontrol</p>
            </div>
            <div>
              <strong>03</strong>
              <p>Şifreli .tbmenu indir → mail ekle</p>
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
                  className="menu-tool__drop"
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
                    onChange={(e) => void onFile(e.target.files?.[0])}
                  />
                  <p className="menu-tool__drop-title">Menü PDF veya fotoğraf yükleyin</p>
                  <p className="menu-tool__drop-hint">
                    Yükleme sonrası “dijital hale getiriliyor” ekranı açılır. Çıktı şifreli .tbmenu’dur.
                  </p>
                  {fileName ? <p className="menu-tool__file">{fileName}</p> : null}
                </div>
              </>
            ) : null}

            {error ? <p className="menu-tool__error">{error}</p> : null}
          </div>

          {phase === 'ready' && (items.length > 0 || pageDataUrls.length > 0) ? (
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
                      onClick={() => void downloadSealed()}
                      disabled={!readyItems.length}
                    >
                      Şifreli menüyü indir
                    </button>
                    {shareSupported ? (
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => void shareSealed()}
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
                      Başvuru maili aç
                    </button>
                  </div>
                </div>

                <p className="menu-tool__lock-note">
                  İndirdiğiniz <strong>.tbmenu</strong> dosyası RSA + AES ile mühürlüdür; tarayıcıda veya başka bir
                  ücretsiz araçta açılamaz. Yalnızca TellBoss private anahtarıyla çözülür. Mailto eki otomatik
                  eklenemez — dosyayı indirdikten sonra mailinize eklerden seçin
                  {shareSupported ? ' (veya “Paylaş” ile Gmail’i deneyin)' : ''}.
                </p>

                {sealedReady ? (
                  <p className="menu-tool__next">
                    Paket hazır. <button type="button" className="text-link-btn" onClick={openApplicationMail}>Başvuru mailini açın</button> ve indirdiğiniz .tbmenu dosyasını ekleyin.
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
                          placeholder="Açıklama"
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
                  Kontrol bitince şifreli dosyayı indirin, ardından{' '}
                  <Link to="/kayit">başvuru</Link> / mail ile .tbmenu’yu ekleyin.
                </p>
              </div>

              <aside className="menu-tool__preview-pane">
                <p className="eyebrow">Misafir önizleme</p>
                <MenuGuestPreview venueName={venueName} items={items} />
              </aside>
            </div>
          ) : null}
        </div>
      </section>

      <FinalCta
        title="Şifreli menü paketini gönderin"
        text="Üyelik yok. .tbmenu dosyasını mailinize ekleyin — yalnızca biz açarız; ücretsiz genel dönüştürücü değildir."
      />
    </>
  )
}
