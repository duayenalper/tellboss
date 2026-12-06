import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  fetchBranding,
  fetchSeason,
  fetchTableLabels,
  logout,
  patchTableLabel,
  upsertSeason,
  updateBranding,
  type TableLabelItem,
} from '../lib/api'

export function BrandingPage() {
  const { venueId = '' } = useParams()
  const navigate = useNavigate()
  const [tagline, setTagline] = useState('')
  const [accent, setAccent] = useState('#e8d5b5')
  const [logoUrl, setLogoUrl] = useState('')
  const [locale, setLocale] = useState('tr-TR')
  const [seasonName, setSeasonName] = useState('')
  const [seasonActive, setSeasonActive] = useState(true)
  const [tables, setTables] = useState<TableLabelItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [brand, season, labels] = await Promise.all([
        fetchBranding(venueId),
        fetchSeason(venueId).catch(() => ({ season: null })),
        fetchTableLabels(venueId).catch(() => ({ items: [] as TableLabelItem[] })),
      ])
      setTagline(brand.brandTagline ?? '')
      setAccent(brand.brandAccent ?? '#e8d5b5')
      setLogoUrl(brand.brandLogoUrl ?? '')
      setLocale(brand.locale || 'tr-TR')
      if (season.season) {
        setSeasonName(season.season.name)
        setSeasonActive(season.season.active)
      }
      setTables(labels.items)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      if (msg.includes('403') || msg.includes('feature_not_entitled')) {
        setError('Marka / sezon / etiket Premium Cafe planında açılır.')
        return
      }
      setError('Yüklenemedi')
    }
  }, [navigate, venueId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function onSaveBrand(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setOk(false)
    setError(null)
    try {
      await updateBranding(venueId, {
        brandTagline: tagline,
        brandAccent: accent,
        brandLogoUrl: logoUrl || null,
        locale,
      })
      if (seasonName.trim().length >= 2) {
        await upsertSeason(venueId, { name: seasonName, active: seasonActive })
      }
      setOk(true)
      await refresh()
    } catch {
      setError('Kaydedilemedi')
    } finally {
      setBusy(false)
    }
  }

  async function onSaveLabel(item: TableLabelItem, guestLabel: string) {
    try {
      await patchTableLabel(venueId, item.id, guestLabel || null)
      await refresh()
    } catch {
      setError('Etiket kaydedilemedi')
    }
  }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Marka & sezon</h1>
          <p className="op-top__meta">Premium cafe vitrin</p>
        </div>
        <div className="op-top__meta">
          <Link className="op-ghost" to="/home">
            Ana sayfa
          </Link>
          <button
            type="button"
            className="op-ghost"
            onClick={() => void logout().then(() => navigate('/login', { replace: true }))}
          >
            Çıkış
          </button>
        </div>
      </header>

      {error ? <p className="op-error">{error}</p> : null}
      {ok ? <p className="op-sub">Kaydedildi.</p> : null}

      <form className="op-deal" onSubmit={onSaveBrand}>
        <label>
          <span>Slogan</span>
          <input
            maxLength={120}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Sahil keyfi"
          />
        </label>
        <label>
          <span>Vurgu rengi</span>
          <input value={accent} onChange={(e) => setAccent(e.target.value)} placeholder="#e8d5b5" />
        </label>
        <label>
          <span>Logo URL (opsiyonel)</span>
          <input
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://…"
          />
        </label>
        <label>
          <span>Varsayılan dil</span>
          <select value={locale} onChange={(e) => setLocale(e.target.value)}>
            <option value="tr-TR">Türkçe</option>
            <option value="en-US">English</option>
          </select>
        </label>
        <label>
          <span>Sezon menü adı</span>
          <input
            maxLength={80}
            value={seasonName}
            onChange={(e) => setSeasonName(e.target.value)}
            placeholder="Yaz menüsü"
          />
        </label>
        <label className="op-deal__check">
          <input
            type="checkbox"
            checked={seasonActive}
            onChange={(e) => setSeasonActive(e.target.checked)}
          />
          <span>Sezon aktif</span>
        </label>
        <button type="submit" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Marka / sezon kaydet'}
        </button>
      </form>

      <h2 className="op-sub">Masa etiketleri</h2>
      <ul className="op-soldout">
        {tables.map((t) => (
          <li key={t.id}>
            <div>
              <strong>{t.label}</strong>
              <span>{t.kind}</span>
            </div>
            <input
              className="op-inline-input"
              defaultValue={t.guestLabel ?? ''}
              placeholder="Misafir etiketi"
              onBlur={(e) => void onSaveLabel(t, e.target.value)}
            />
          </li>
        ))}
      </ul>
    </main>
  )
}
