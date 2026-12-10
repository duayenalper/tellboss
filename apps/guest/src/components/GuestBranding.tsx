import { createContext, useContext, useEffect, useState, type CSSProperties } from 'react'
import { Outlet, useParams, useSearchParams } from 'react-router-dom'
import { fetchVenueProfile, type VenueProfile } from '../lib/api'
import { useOnlineRevision } from '../lib/useOnlineRevision'

const ProfileContext = createContext<VenueProfile | null>(null)
export const useGuestProfile = () => useContext(ProfileContext)

function luminance(hex: string) {
  const rgb = hex.slice(1).match(/../g)!.map(x => parseInt(x, 16) / 255)
  const [r, g, b] = rgb.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b
}

export function GuestBrandingLayout() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sp = params.get('sp')
  const key = JSON.stringify([slug, sp])
  const [result, setResult] = useState<{ key: string; profile: VenueProfile | null } | null>(null)
  const onlineRevision = useOnlineRevision()
  useEffect(() => {
    let cancelled = false
    fetchVenueProfile(slug, sp).then(profile => {
      if (!cancelled) setResult({ key, profile })
    }).catch(() => { if (!cancelled) setResult({ key, profile: null }) })
    return () => { cancelled = true }
  }, [slug, sp, key, onlineRevision])
  const profile = result?.key === key ? result.profile : null
  const accent = profile?.branding?.accent
  // Dark brand colors remain visible as a decorative swatch; text uses the
  // default light accent unless contrast on the existing dark UI is sufficient.
  const style = accent && /^#[0-9a-f]{6}$/i.test(accent) ? {
    '--brand-color': accent,
    '--accent': (luminance(accent) + .05) / (luminance('#24374a') + .05) >= 4.5 ? accent : '#e8d5b5',
  } as CSSProperties : undefined
  return <ProfileContext.Provider value={profile}>
    <div key={key} className="guest-brand-scope" style={style}><Outlet /></div>
  </ProfileContext.Provider>
}

function BrandLogo({ url }: { url: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? null : <img className="guest-brand-logo" src={url} alt="" onError={() => setFailed(true)} referrerPolicy="no-referrer" />
}

export function GuestBrand({ showVenue = true }: { showVenue?: boolean }) {
  const profile = useGuestProfile()
  const brand = profile?.branding
  let logo: string | undefined
  try {
    const url = new URL(brand?.logoUrl ?? '')
    if (url.protocol === 'https:' && !url.username && !url.password) logo = url.href
  } catch { /* optional logo */ }
  return <div className={brand ? 'guest-brand-identity guest-brand-identity--custom' : 'guest-brand-identity'}>
    {logo && <BrandLogo key={logo} url={logo} />}
    <div>
      <p className="guest__brand">TellBoss</p>
      {showVenue && brand && <p className="guest-brand-name">{profile?.name}</p>}
      {brand?.tagline && <p className="guest__tagline">{brand.tagline}</p>}
    </div>
  </div>
}
