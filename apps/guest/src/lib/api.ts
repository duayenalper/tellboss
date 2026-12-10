const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

export function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export async function submitFeedback(
  slug: string,
  payload: {
    body: string
    rating?: number
    contactEmail?: string
    servicePointId?: string | null
    website?: string
  },
): Promise<{ ok: boolean; id: string }> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/feedback`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (res.status === 429) throw new Error('rate_limited')
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `submit_failed_${res.status}`)
  }
  return (await res.json()) as { ok: boolean; id: string }
}

export async function submitRoomRequest(
  slug: string,
  payload: {
    servicePointId: string
    body: string
    kind: string
  },
  idempotencyKey = newIdempotencyKey(),
): Promise<{ ok: boolean; replayed: boolean }> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/requests`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'idempotency-key': idempotencyKey,
    },
    body: JSON.stringify(payload),
  })
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (res.status === 400) {
    const text = await res.text().catch(() => '')
    if (text.includes('invalid_service_point')) throw new Error('invalid_service_point')
    throw new Error(text || 'bad_request')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `submit_failed_${res.status}`)
  }
  return (await res.json()) as { ok: boolean; replayed: boolean }
}

export type RoomServiceOrderItem = {
  name: string
  quantity: number
  unitPriceMinor: number
}

export async function submitRoomServiceOrder(
  slug: string,
  payload: {
    servicePointId: string
    note?: string
    items: RoomServiceOrderItem[]
  },
  idempotencyKey = newIdempotencyKey(),
): Promise<{ ok: boolean; replayed: boolean; orderId: string; publicOrderCode: string; servicePointLabel: string; status: string }> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      'idempotency-key': idempotencyKey,
    },
    body: JSON.stringify({
      servicePointId: payload.servicePointId,
      note: payload.note,
      items: payload.items,
    }),
  })
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (res.status === 400) {
    const text = await res.text().catch(() => '')
    if (text.includes('room_service_requires_room')) throw new Error('room_service_requires_room')
    if (text.includes('invalid_service_point')) throw new Error('invalid_service_point')
    throw new Error(text || 'bad_request')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `submit_failed_${res.status}`)
  }
  const data = (await res.json()) as {
    ok: boolean
    replayed: boolean
    order: { id: string; publicOrderCode: string; status: string; servicePoint: { label: string; guestLabel?: string | null } }
  }
  return {
    ok: data.ok,
    replayed: data.replayed,
    orderId: data.order.id,
    publicOrderCode: data.order.publicOrderCode,
    servicePointLabel: data.order.servicePoint.guestLabel || data.order.servicePoint.label,
    status: data.order.status,
  }
}

export type PublicDeal = {
  title: string
  titleEn?: string | null
  body: string
  bodyEn?: string | null
  startsAt: string | null
  endsAt: string | null
}

export async function fetchPublicDeal(slug: string): Promise<PublicDeal | null> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/deal`, {
    cache: 'no-cache',
  })
  if (!res.ok) return null
  const data = (await res.json()) as { deal: PublicDeal | null }
  return data.deal
}

export type VenueCapabilities = {
  slug: string
  name: string
  vertical: string
  plan: string
  locale?: string
  features: string[]
}

export async function fetchVenueCapabilities(
  slug: string,
): Promise<VenueCapabilities | null> {
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/capabilities`,
    { cache: 'no-cache' },
  )
  if (!res.ok) return null
  return (await res.json()) as VenueCapabilities
}

export type VenueProfile = {
  slug: string
  name: string
  locale: string
  i18n: boolean
  branding: { tagline: string | null; accent: string | null; logoUrl: string | null } | null
  season: { name: string } | null
  tableLabel: string | null
  features: string[]
}

export async function fetchVenueProfile(
  slug: string,
  servicePointId?: string | null,
): Promise<VenueProfile | null> {
  const qs = servicePointId ? `?sp=${encodeURIComponent(servicePointId)}` : ''
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/profile${qs}`,
    { cache: 'no-cache' },
  )
  if (!res.ok) return null
  return (await res.json()) as VenueProfile
}

/** Fire-and-forget visit beacon for loyalty/analytics (P15). Failures are ignored. */
export function recordVisit(slug: string, servicePointId?: string | null): void {
  void fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/visits`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ servicePointId: servicePointId ?? null }),
    keepalive: true,
  }).catch(() => undefined)
}

export async function submitTableCall(
  slug: string,
  payload: { servicePointId: string; kind: 'call_waiter' | 'bill_request' },
  idempotencyKey = newIdempotencyKey(),
): Promise<{ ok: boolean; replayed: boolean }> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/requests`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'idempotency-key': idempotencyKey,
    },
    body: JSON.stringify({
      servicePointId: payload.servicePointId,
      kind: payload.kind,
      body: payload.kind === 'call_waiter' ? 'Garson çağır' : 'Hesap iste',
    }),
  })
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 400) {
    const text = await res.text().catch(() => '')
    if (text.includes('table_call_requires_table')) throw new Error('table_call_requires_table')
    if (text.includes('invalid_service_point')) throw new Error('invalid_service_point')
    throw new Error(text || 'bad_request')
  }
  if (!res.ok) throw new Error(`submit_failed_${res.status}`)
  return (await res.json()) as { ok: boolean; replayed: boolean }
}

/** Menu major TRY → order minor units. */
export function tryToMinor(priceMajor: number): number {
  return Math.round(priceMajor * 100)
}

export type LoyaltyAccount = {
  id: string
  email: string
  venueId?: string
  stampsBalance: number
  pointsBalance: number
}

export type LoyaltyMe =
  | { authenticated: false; venueId: string }
  | { authenticated: true; venueId: string; account: LoyaltyAccount }

export async function fetchLoyaltyMe(slug: string): Promise<LoyaltyMe | null> {
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/loyalty/me`,
    { credentials: 'include', cache: 'no-cache' },
  )
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (!res.ok) return null
  return (await res.json()) as LoyaltyMe
}

export async function requestLoyaltyOtp(slug: string, email: string): Promise<{ ok: boolean }> {
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/loyalty/otp/request`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email }),
    },
  )
  if (res.status === 429) throw new Error('otp_rate_limited')
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (res.status === 400) throw new Error('invalid_email')
  if (!res.ok) throw new Error(`otp_request_failed_${res.status}`)
  return (await res.json()) as { ok: boolean }
}

export async function verifyLoyaltyOtp(
  slug: string,
  email: string,
  code: string,
): Promise<{ ok: boolean; account: LoyaltyAccount }> {
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/loyalty/otp/verify`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, code }),
    },
  )
  if (res.status === 429) throw new Error('otp_locked')
  if (res.status === 401) throw new Error('otp_invalid')
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (res.status === 404) throw new Error('venue_not_found')
  if (res.status === 400) {
    const text = await res.text().catch(() => '')
    if (text.includes('otp_expired')) throw new Error('otp_expired')
    if (text.includes('otp_not_found')) throw new Error('otp_not_found')
    throw new Error('invalid_code')
  }
  if (!res.ok) throw new Error(`otp_verify_failed_${res.status}`)
  return (await res.json()) as { ok: boolean; account: LoyaltyAccount }
}

export async function checkInLoyalty(
  slug: string,
): Promise<{ ok: boolean; credited: boolean; account: LoyaltyAccount }> {
  const res = await fetch(
    `${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/loyalty/check-in`,
    { method: 'POST', credentials: 'include' },
  )
  if (res.status === 401) throw new Error('unauthenticated')
  if (res.status === 403) throw new Error('feature_not_entitled')
  if (!res.ok) throw new Error(`check_in_failed_${res.status}`)
  return (await res.json()) as { ok: boolean; credited: boolean; account: LoyaltyAccount }
}

export async function logoutLoyalty(slug: string): Promise<void> {
  const res = await fetch(`${API_BASE}/v1/public/venues/${encodeURIComponent(slug)}/loyalty/logout`, {
    method: 'POST',
    credentials: 'include',
  })
  if (!res.ok) throw new Error(`logout_failed_${res.status}`)
}
