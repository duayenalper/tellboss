import { useEffect, useState } from 'react'
import { useOnlineRevision } from './useOnlineRevision'
import { fetchVenueCapabilities, type VenueCapabilities } from './api'

export type GuestRoute = '' | 'portal' | 'request' | 'room-service' | 'feedback' | 'sadakat'

export function guestPath(slug: string, route: GuestRoute, sp: string | null) {
  return `/m/${encodeURIComponent(slug)}${route ? `/${route}` : ''}${sp ? `?sp=${encodeURIComponent(sp)}` : ''}`
}

export function useVenueCapabilities(slug: string) {
  const [result, setResult] = useState<{ slug: string; caps: VenueCapabilities | null } | null>(null)
  const onlineRevision = useOnlineRevision()
  useEffect(() => {
    let cancelled = false
    fetchVenueCapabilities(slug)
      .then(caps => { if (!cancelled) setResult({ slug, caps }) })
      .catch(() => { if (!cancelled) setResult({ slug, caps: null }) })
    return () => { cancelled = true }
  }, [slug, onlineRevision])
  return result?.slug === slug ? { loading: false, caps: result.caps } : { loading: true, caps: null }
}
