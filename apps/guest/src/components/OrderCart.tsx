import { useRef, useState, type FormEvent } from 'react'
import { newIdempotencyKey, submitRoomServiceOrder, tryToMinor } from '../lib/api'
import { formatTry } from '../lib/snapshot'

const ORDER_LABELS: Record<string, string> = { RECEIVED: 'Alındı', PREPARING: 'Hazırlanıyor', READY: 'Hazır', COMPLETED: 'Tamamlandı', CANCELLED: 'İptal edildi' }

type Line = { key: string; name: string; unitPriceMinor: number; quantity: number }

/** Shared café / room-service basket. One key per submitted basket, including retries. */
export function useOrderCart(slug: string, servicePointId: string | null, room = false) {
  const [lines, setLines] = useState<Line[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ publicOrderCode: string; servicePointLabel: string; status: string } | null>(null)
  const pending = useRef(false)
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null)
  function add(name: string, price: number | null) {
    if (price == null || pending.current || done) return
    const unitPriceMinor = tryToMinor(price)
    const key = JSON.stringify([name, unitPriceMinor])
    setLines(prev => prev.some(l => l.key === key)
      ? prev.map(l => l.key === key ? { ...l, quantity: Math.min(99, l.quantity + 1) } : l)
      : [...prev, { key, name, unitPriceMinor, quantity: 1 }])
  }
  function change(key: string, delta: number) {
    if (pending.current || done) return
    setLines(prev => prev.map(l => l.key === key ? { ...l, quantity: Math.min(99, l.quantity + delta) } : l).filter(l => l.quantity > 0))
  }
  const total = lines.reduce((sum, l) => sum + l.unitPriceMinor * l.quantity, 0)
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (pending.current || done || !servicePointId || !lines.length) return
    const payload = { servicePointId, note: note.trim() || undefined, items: lines.map(({ name, quantity, unitPriceMinor }) => ({ name, quantity, unitPriceMinor })) }
    const fingerprint = JSON.stringify(payload)
    if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: newIdempotencyKey() }
    pending.current = true; setBusy(true); setError(null)
    try {
      const result = await submitRoomServiceOrder(slug, payload, attempt.current.key)
      setDone({ publicOrderCode: result.publicOrderCode, servicePointLabel: result.servicePointLabel, status: result.status })
    } catch (err) {
      const code = err instanceof Error ? err.message : ''
      setError(code === 'feature_not_entitled' ? 'Bu planda sipariş kapalı.'
        : /invalid_service_point|room_service_requires_room|table_order_requires_table/.test(code) ? room ? 'Oda bağlantısı geçersiz. QR ile tekrar açın.' : 'Masa veya kasa bağlantısı geçersiz. QR ile tekrar açın.'
        : /catalog_item_unavailable|catalog_price_changed|catalog_item_not_found|published_menu_not_found/.test(code) ? 'Menü değişti veya ürün tükendi. Güncel menüyü yeniden açın.'
        : 'Sipariş gönderilemedi. Lütfen tekrar deneyin.')
    } finally { pending.current = false; setBusy(false) }
  }
  function reset() { setLines([]); setNote(''); setDone(null); setError(null); attempt.current = null }
  return { lines, note, setNote, busy, error, done, add, change, total, submit, reset }
}

export function OrderCart({ cart, servicePointId, room = false }: { cart: ReturnType<typeof useOrderCart>; servicePointId: string | null; room?: boolean }) {
  if (cart.done) return (
    <section className="guest-cart guest-order-confirmation" role="status">
      <h2>Sipariş alındı</h2>
      <p className="guest__hint">Sipariş kodunuz</p>
      <strong className="guest-order-code">{cart.done.publicOrderCode}</strong>
      <p className="guest__hint">{room ? 'Oda' : 'Masa / kasa'}: {cart.done.servicePointLabel}</p>
      <p className="guest__hint">Durum: {ORDER_LABELS[cart.done.status] ?? 'Sipariş kaydedildi'}</p>
      <p className="guest__hint">{room ? 'Ödeme odaya yazılır veya teslimatta' : 'Ödeme işletmede yapılır'} — TellBoss tahsil etmez.</p>
      <button type="button" className="guest-form__submit" onClick={cart.reset}>Yeni sipariş</button>
    </section>
  )
  return <form className="guest-cart" onSubmit={cart.submit}>
    <h2 className="guest-cart__title">Sepet</h2>
    {cart.lines.length === 0 ? <p className="guest__hint">Henüz ürün yok.</p> : <ul className="guest-cart__list">{cart.lines.map(line => <li key={line.key} className="guest-cart__line">
      <div><strong>{line.name}</strong><span className="guest__hint"> · {formatTry(line.unitPriceMinor / 100)} × {line.quantity}</span></div>
      <div className="guest-cart__qty"><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, -1)} aria-label="Azalt">−</button><span>{line.quantity}</span><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, 1)} aria-label="Artır">+</button><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, -line.quantity)} aria-label="Ürünü çıkar">×</button></div>
    </li>)}</ul>}
    <p className="guest-cart__total">Toplam {formatTry(cart.total / 100)}</p>
    <label className="guest-form__field"><span>Not (isteğe bağlı)</span><textarea rows={2} maxLength={500} disabled={cart.busy} value={cart.note} onChange={e => cart.setNote(e.target.value)} placeholder="Alerji, ekstra sos…" /></label>
    {cart.error && <p className="guest-form__error" role="alert">{cart.error}</p>}
    <button type="submit" className="guest-form__submit" disabled={cart.busy || !servicePointId || !cart.lines.length}>{cart.busy ? 'Gönderiliyor…' : room ? 'Odaya sipariş gönder' : 'Sipariş gönder'}</button>
  </form>
}
