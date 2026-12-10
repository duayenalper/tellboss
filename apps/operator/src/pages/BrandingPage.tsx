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
  const [venueName, setVenueName] = useState('')
  const [features, setFeatures] = useState<string[]>([])
  const [logoFailed, setLogoFailed] = useState(false)
  const [tagline, setTagline] = useState('')
  const [accent, setAccent] = useState('')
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
      const brand = await fetchBranding(venueId)
      const [season, labels] = await Promise.all([
        brand.features.includes('season_menu') ? fetchSeason(venueId) : Promise.resolve({ season: null }),
        brand.features.includes('table_labels') ? fetchTableLabels(venueId) : Promise.resolve({ items: [] as TableLabelItem[] }),
      ])
      setTagline(brand.brandTagline ?? '')
      setAccent(brand.brandAccent ?? '')
      setLogoUrl(brand.brandLogoUrl ?? '')
      setLocale(brand.locale || 'tr-TR')
      if (season.season) {
        setSeasonName(season.season.name)
        setSeasonActive(season.season.active)
      } else { setSeasonName(''); setSeasonActive(true) }
      setTables(labels.items)
      setFeatures(brand.features)
      setVenueName(brand.name)
      setError(null)
      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'load_failed'
      if (msg.includes('401') || msg.includes('unauthenticated')) {
        navigate('/login', { replace: true })
        return
      }
      if (msg.includes('403') || msg.includes('feature_not_entitled')) {
        setError('Marka ayarları Premium Cafe ve Premium Hotel planlarında açılır.')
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
    if (busy || !venueName) return
    setBusy(true)
    setOk(false)
    setError(null)
    try {
      await updateBranding(venueId, {
        brandTagline: tagline,
        brandAccent: accent || null,
        brandLogoUrl: logoUrl || null,
        locale,
      })
      if (features.includes('season_menu') && seasonName.trim().length >= 2) {
        await upsertSeason(venueId, { name: seasonName, active: seasonActive })
      }
      if (await refresh()) setOk(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      setError(message.includes('invalid_logo_url') ? 'Logo adresi geçerli, kimlik bilgisi içermeyen bir HTTPS adresi olmalı.' : 'Kaydedilemedi')
    } finally {
      setBusy(false)
    }
  }

  async function onSaveLabel(item: TableLabelItem, guestLabel: string) {
    try {
      if (guestLabel.trim() === (item.guestLabel ?? '')) return
      await patchTableLabel(venueId, item.id, guestLabel || null)
      setTables(previous => previous.map(t => t.id === item.id ? { ...t, guestLabel: guestLabel.trim() || null } : t))
    } catch {
      setError('Etiket kaydedilemedi')
    }
  }

  let previewLogo: string | undefined
  try {
    const url = new URL(logoUrl)
    if (url.protocol === 'https:' && !url.username && !url.password) previewLogo = url.href
  } catch { /* Optional URL may still be incomplete while typing. */ }

  return (
    <main className="op">
      <header className="op-top">
        <div>
          <p className="op-brand">TellBoss</p>
          <h1>Marka & sezon</h1>
          <p className="op-top__meta">Premium işletme vitrini</p>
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

      {!venueName && !error && <p className="op-sub">Yükleniyor…</p>}
      {venueName && <form className="op-deal" onSubmit={onSaveBrand}>
        <fieldset className="op-deal-fields" disabled={busy}>
        <section className="op-brand-preview" style={{ borderLeftColor: /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#e8d5b5' }} aria-label="Marka önizlemesi">
          {previewLogo && !logoFailed && <img src={previewLogo} alt="" referrerPolicy="no-referrer" onError={() => setLogoFailed(true)} />}
          <div><small>Misafir önizlemesi · TellBoss</small><h2>{venueName}</h2>{tagline && <p>{tagline}</p>}</div>
        </section>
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
          <input type="color" value={accent || '#e8d5b5'} onChange={(e) => setAccent(e.target.value)} />
        </label>
        <button className="op-ghost" type="button" onClick={() => setAccent('')}>Varsayılan rengi kullan</button>
        <label>
          <span>Logo URL (opsiyonel)</span>
          <input
            type="url"
            maxLength={2048}
            value={logoUrl}
            onChange={(e) => { setLogoUrl(e.target.value); setLogoFailed(false) }}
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
        {features.includes('season_menu') && <>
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
        </>}
        </fieldset>
        <button type="submit" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </form>}

      {features.includes('table_labels') && <>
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
              maxLength={40}
              onBlur={(e) => void onSaveLabel(t, e.target.value)}
            />
          </li>
        ))}
      </ul></>}
    </main>
  )
}
