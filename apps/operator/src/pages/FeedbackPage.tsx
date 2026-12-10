import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchFeedback, type FeedbackFilters, type FeedbackView } from '../lib/api'

const EMPTY: FeedbackFilters = { from: '', to: '', rating: '' }
const PAGE_SIZE = 20
const STATUS = { received: 'Bildirim bekliyor', notified: 'Bildirim işlendi', archived: 'Arşivlendi' } as const
const POINT = { table: 'Masa', room: 'Oda', counter: 'Kasa / resepsiyon' } as Record<string, string>

export function FeedbackPage() {
  const { venueId = '' } = useParams()
  return <FeedbackContent key={venueId} venueId={venueId} />
}

function FeedbackContent({ venueId }: { venueId: string }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<FeedbackFilters>(EMPTY)
  const [filters, setFilters] = useState<FeedbackFilters>(EMPTY)
  const [skip, setSkip] = useState(0)
  const [revision, setRevision] = useState(0)
  const [data, setData] = useState<FeedbackView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true); setError(null); setData(null)
    fetchFeedback(venueId, filters, skip, PAGE_SIZE)
      .then(result => { if (!cancelled) setData(result) })
      .catch(err => {
        if (cancelled) return
        const message = err instanceof Error ? err.message : ''
        if (message.includes('401') || message.includes('unauthenticated')) { navigate('/login', { replace: true }); return }
        setError(message.includes('feedback_access_required') || message.includes('403')
          ? 'Geri bildirimleri yönetici veya işletme sahibi görüntüleyebilir.' : 'Geri bildirimler yüklenemedi. Tekrar deneyin.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [venueId, filters, skip, revision, navigate])

  function apply(e: FormEvent) {
    e.preventDefault()
    if (draft.from && draft.to && draft.from > draft.to) { setFilterError('Başlangıç tarihi bitiş tarihinden sonra olamaz.'); return }
    setFilterError(null); setSkip(0); setFilters({ ...draft })
  }

  return <main className="op">
    <header className="op-top">
      <div><p className="op-brand">TellBoss</p><h1>Geri bildirimler</h1><p className="op-sub">{data?.venue.name ?? 'Müşteri deneyimi'}</p></div>
      <div className="op-top__meta"><button className="op-ghost" type="button" disabled={loading} onClick={() => setRevision(n => n + 1)}>Yenile</button><Link className="op-ghost" to="/home">Ana sayfa</Link></div>
    </header>
    <form className="op-feedback-filters" onSubmit={apply}>
      <label>Başlangıç tarihi<input type="date" value={draft.from} onChange={e => setDraft(prev => ({ ...prev, from: e.target.value }))}/></label>
      <label>Bitiş tarihi<input type="date" value={draft.to} onChange={e => setDraft(prev => ({ ...prev, to: e.target.value }))}/></label>
      <label htmlFor="feedback-rating">Puan<select id="feedback-rating" aria-label="Puan" value={draft.rating} onChange={e => setDraft(prev => ({ ...prev, rating: e.target.value }))}>
        <option value="">Tüm puanlar</option>{[5,4,3,2,1].map(rating => <option key={rating} value={rating}>{rating} / 5</option>)}<option value="unrated">Puansız</option>
      </select></label>
      <button className="op-ghost" type="submit">Filtrele</button><button className="op-ghost" type="button" onClick={() => { setDraft(EMPTY); setFilters({ ...EMPTY }); setSkip(0); setFilterError(null) }}>Temizle</button>
    </form>
    <p className="op-sub op-feedback-hint">Tarihler işletmenin saat dilimine göredir. Özet, seçili filtrelerin tüm kayıtlarını kapsar.</p>
    {filterError && <p className="op-error" role="alert">{filterError}</p>}
    {loading && <p className="op-sub" role="status">Geri bildirimler yükleniyor…</p>}
    {error && <p className="op-error" role="alert">{error}</p>}
    {data && <>
      <section className="op-feedback-stats" aria-label="Geri bildirim özeti">
        <div><span>Toplam geri bildirim</span><strong>{data.summary.total}</strong></div>
        <div><span>Ortalama puan</span><strong>{data.summary.averageRating == null ? '—' : `${data.summary.averageRating.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} / 5`}</strong></div>
        <div><span>Puanlı değerlendirme</span><strong>{data.summary.rated}</strong></div>
      </section>
      {data.items.length === 0 ? <p className="op-sub op-feedback-empty">Bu filtrelere uygun geri bildirim bulunamadı.</p> : <ul className="op-feedback-list">
        {data.items.map(row => <li key={row.id} className="op-card op-feedback-card">
          <div className="op-feedback-head"><strong>{row.rating == null ? 'Puansız değerlendirme' : `${row.rating} / 5`}</strong><time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString('tr-TR', { timeZone: data.venue.timezone })}</time></div>
          <p className="op-feedback-body">{row.body}</p>
          <dl><div><dt>Hizmet noktası</dt><dd>{row.servicePoint ? `${POINT[row.servicePoint.kind] ?? 'Nokta'}: ${row.servicePoint.guestLabel || row.servicePoint.label}` : row.servicePointId ? 'Eski kayıt · etiket yok' : 'Belirtilmedi'}</dd></div><div><dt>İletişim</dt><dd>{row.contactEmail ?? 'Paylaşılmadı'}</dd></div><div><dt>Bildirim durumu</dt><dd>{STATUS[row.status]}</dd></div></dl>
        </li>)}
      </ul>}
      <div className="op-feedback-pagination"><span>{data.pagination.total ? `${skip + 1}–${skip + data.items.length} / ${data.pagination.total}` : '0 kayıt'}</span><button type="button" className="op-ghost" disabled={skip === 0} onClick={() => setSkip(n => Math.max(0, n - PAGE_SIZE))}>Önceki</button><button type="button" className="op-ghost" disabled={skip + PAGE_SIZE >= data.pagination.total} onClick={() => setSkip(n => n + PAGE_SIZE)}>Sonraki</button></div>
    </>}
  </main>
}
