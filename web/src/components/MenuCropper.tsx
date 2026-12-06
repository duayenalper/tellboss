import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { cropDataUrl } from '../lib/menuImages'

type Box = { x: number; y: number; w: number; h: number }

export function MenuCropper({
  pageDataUrl,
  onCancel,
  onCrop,
}: {
  pageDataUrl: string
  onCancel: () => void
  onCrop: (dataUrl: string) => void
}) {
  const imgRef = useRef<HTMLImageElement>(null)
  const [natural, setNatural] = useState({ w: 1, h: 1 })
  const [box, setBox] = useState<Box | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setBox(null)
  }, [pageDataUrl])

  function point(e: ReactPointerEvent) {
    const el = imgRef.current
    if (!el) return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * el.clientWidth
    const y = ((e.clientY - rect.top) / rect.height) * el.clientHeight
    return {
      x: Math.min(Math.max(0, x), el.clientWidth),
      y: Math.min(Math.max(0, y), el.clientHeight),
    }
  }

  async function confirm() {
    if (!box || box.w < 8 || box.h < 8) return
    setBusy(true)
    try {
      const dataUrl = await cropDataUrl(pageDataUrl, box, {
        w: natural.w || imgRef.current?.clientWidth || 1,
        h: natural.h || imgRef.current?.clientHeight || 1,
      })
      onCrop(dataUrl)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="menu-crop">
      <p className="menu-crop__hint">Ürün görselini sürükleyerek seçin, sonra “Kırp” deyin.</p>
      <div
        className="menu-crop__stage"
        onPointerDown={(e) => {
          const p = point(e)
          setDrag(p)
          setBox({ x: p.x, y: p.y, w: 0, h: 0 })
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag) return
          const p = point(e)
          setBox({
            x: Math.min(drag.x, p.x),
            y: Math.min(drag.y, p.y),
            w: Math.abs(p.x - drag.x),
            h: Math.abs(p.y - drag.y),
          })
        }}
        onPointerUp={() => setDrag(null)}
      >
        <img
          ref={imgRef}
          src={pageDataUrl}
          alt="Menü sayfası"
          draggable={false}
          onLoad={(e) => {
            const el = e.currentTarget
            setNatural({ w: el.clientWidth, h: el.clientHeight })
          }}
        />
        {box ? (
          <div
            className="menu-crop__box"
            style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          />
        ) : null}
      </div>
      <div className="menu-crop__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Vazgeç
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!box || busy}
          onClick={() => void confirm()}
        >
          {busy ? 'Kırpılıyor…' : 'Kırp ve ürüne bağla'}
        </button>
      </div>
    </div>
  )
}
