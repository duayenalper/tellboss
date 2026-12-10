import { useRef, useState, type FormEvent } from 'react'
import { newIdempotencyKey, submitRoomServiceOrder, tryToMinor } from '../lib/api'
import { localized, type GuestLang } from '../lib/i18n'
import { formatTry } from '../lib/snapshot'

const ORDER_LABELS: Record<string, string> = { RECEIVED: 'Alındı', PREPARING: 'Hazırlanıyor', READY: 'Hazır', COMPLETED: 'Tamamlandı', CANCELLED: 'İptal edildi' }

type Line = { key: string; name: string; nameEn?: string; unitPriceMinor: number; quantity: number }

/** Shared café / room-service basket. One key per submitted basket, including retries. */
export function useOrderCart(slug: string, servicePointId: string | null) {
  const [lines, setLines] = useState<Line[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ publicOrderCode: string; servicePointLabel: string; status: string } | null>(null)
  const pending = useRef(false)
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null)
  function add(name: string, price: number | null, nameEn?: string) {
    if (price == null || pending.current || done) return
    const unitPriceMinor = tryToMinor(price)
    const key = JSON.stringify([name, unitPriceMinor])
    setLines(prev => prev.some(l => l.key === key)
      ? prev.map(l => l.key === key ? { ...l, quantity: Math.min(99, l.quantity + 1) } : l)
      : [...prev, { key, name, nameEn, unitPriceMinor, quantity: 1 }])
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
      setError(code)
    } finally { pending.current = false; setBusy(false) }
  }
  function reset() { setLines([]); setNote(''); setDone(null); setError(null); attempt.current = null }
  return { lines, note, setNote, busy, error, done, add, change, total, submit, reset }
}

export function OrderCart({ cart, servicePointId, room = false, lang = 'tr' }: { cart: ReturnType<typeof useOrderCart>; servicePointId: string | null; room?: boolean; lang?: GuestLang }) {
  const l = (tr: string, en: string) => localized(lang, tr, en)
  const error = cart.error === null ? null : cart.error === 'feature_not_entitled' ? l('Bu planda sipariş kapalı.', 'Ordering is not available on this plan.')
    : /invalid_service_point|room_service_requires_room|table_order_requires_table/.test(cart.error) ? room ? l('Oda bağlantısı geçersiz. QR ile tekrar açın.', 'Invalid room link. Open the room QR again.') : l('Masa veya kasa bağlantısı geçersiz. QR ile tekrar açın.', 'Invalid table or counter link. Open the QR again.')
    : /catalog_item_unavailable|catalog_price_changed|catalog_item_not_found|published_menu_not_found/.test(cart.error) ? l('Menü değişti veya ürün tükendi. Güncel menüyü yeniden açın.', 'The menu changed or an item sold out. Reopen the current menu.')
    : l('Sipariş gönderilemedi. Lütfen tekrar deneyin.', 'Could not send the order. Please try again.')
  const englishStatuses: Record<string, string> = { RECEIVED: 'Received', PREPARING: 'Preparing', READY: 'Ready', COMPLETED: 'Completed', CANCELLED: 'Cancelled' }

  if (cart.done) return (
    <section className="guest-cart guest-order-confirmation" role="status">
      <h2>{l('Sipariş alındı', 'Order received')}</h2>
      <p className="guest__hint">{l('Sipariş kodunuz', 'Your order code')}</p>
      <strong className="guest-order-code">{cart.done.publicOrderCode}</strong>
      <p className="guest__hint">{room ? l('Oda', 'Room') : l('Masa / kasa', 'Table / counter')}: {cart.done.servicePointLabel}</p>
      <p className="guest__hint">{l('Durum', 'Status')}: {l(ORDER_LABELS[cart.done.status] ?? 'Sipariş kaydedildi', englishStatuses[cart.done.status] ?? 'Order recorded')}</p>
      <p className="guest__hint">{room ? l('Ödeme odaya yazılır veya teslimatta', 'Pay on delivery or charge to the room') : l('Ödeme işletmede yapılır', 'Pay at the venue')} — {l('TellBoss tahsil etmez.', 'TellBoss does not collect payment.')}</p>
      <button type="button" className="guest-form__submit" onClick={cart.reset}>{l('Yeni sipariş', 'New order')}</button>
    </section>
  )
  return <form className="guest-cart" onSubmit={cart.submit}>
    <h2 className="guest-cart__title">{l('Sepet', 'Cart')}</h2>
    {cart.lines.length === 0 ? <p className="guest__hint">{l('Henüz ürün yok.', 'Your cart is empty.')}</p> : <ul className="guest-cart__list">{cart.lines.map(line => <li key={line.key} className="guest-cart__line">
      <div><strong>{localized(lang, line.name, line.nameEn)}</strong><span className="guest__hint"> · {formatTry(line.unitPriceMinor / 100)} × {line.quantity}</span></div>
      <div className="guest-cart__qty"><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, -1)} aria-label={l('Azalt', 'Decrease')}>−</button><span>{line.quantity}</span><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, 1)} aria-label={l('Artır', 'Increase')}>+</button><button type="button" disabled={cart.busy} onClick={() => cart.change(line.key, -line.quantity)} aria-label={l('Ürünü çıkar', 'Remove item')}>×</button></div>
    </li>)}</ul>}
    <p className="guest-cart__total">{l('Toplam', 'Total')} {formatTry(cart.total / 100)}</p>
    <label className="guest-form__field"><span>{l('Not (isteğe bağlı)', 'Note (optional)')}</span><textarea rows={2} maxLength={500} disabled={cart.busy} value={cart.note} onChange={e => cart.setNote(e.target.value)} placeholder={l('Alerji, ekstra sos…', 'Allergies, extra sauce…')} /></label>
    {error && <p className="guest-form__error" role="alert">{error}</p>}
    <button type="submit" className="guest-form__submit" disabled={cart.busy || !servicePointId || !cart.lines.length}>{cart.busy ? l('Gönderiliyor…', 'Sending…') : room ? l('Odaya sipariş gönder', 'Send room order') : l('Sipariş gönder', 'Send order')}</button>
  </form>
}
