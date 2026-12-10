const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `http_${res.status}`)
  }
  return (await res.json()) as T
}

export type Membership = {
  role: string
  organizationId: string
  venueId: string | null
}

export type Me = {
  id: string
  email: string
  name: string | null
  memberships: Membership[]
}

export type BoardOrder = {
  id: string
  publicOrderCode: string
  status: 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
  version: number
  note: string | null
  createdAt: string
  servicePoint: { id: string; label: string; guestLabel?: string | null; kind: string }
  items: Array<{ id: string; name: string; quantity: number; unitPriceMinor: number }>
}

export type BoardPayload = {
  items: BoardOrder[]
  fingerprint: string
}

export function login(email: string, password: string) {
  return api<{ ok: boolean }>('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function logout() {
  return api<{ ok: boolean }>('/v1/auth/logout', { method: 'POST' })
}

export function fetchMe() {
  return api<Me>('/v1/me')
}

export function fetchBoard(venueId: string) {
  return api<BoardPayload>(`/v1/venues/${encodeURIComponent(venueId)}/orders/board`)
}

export function transitionOrder(
  venueId: string,
  orderId: string,
  to: string,
  expectedVersion: number,
) {
  return api<{ ok: boolean; order: BoardOrder }>(
    `/v1/venues/${encodeURIComponent(venueId)}/orders/${encodeURIComponent(orderId)}/transition`,
    {
      method: 'POST',
      body: JSON.stringify({ to, expectedVersion }),
    },
  )
}

export function boardStreamUrl(venueId: string) {
  return `${API_BASE}/v1/venues/${encodeURIComponent(venueId)}/orders/stream`
}

export function nextStatus(status: BoardOrder['status']): string | null {
  if (status === 'RECEIVED') return 'PREPARING'
  if (status === 'PREPARING') return 'READY'
  if (status === 'READY') return 'COMPLETED'
  return null
}

export function statusLabel(status: string) {
  switch (status) {
    case 'RECEIVED':
      return 'Yeni'
    case 'PREPARING':
      return 'Hazırlanıyor'
    case 'READY':
      return 'Hazır'
    case 'COMPLETED':
      return 'Tamamlandı'
    case 'OPEN':
      return 'Açık'
    case 'IN_PROGRESS':
      return 'İşlemde'
    case 'RESOLVED':
      return 'Çözüldü'
    case 'CANCELLED':
      return 'İptal'
    default:
      return status
  }
}

export type QueueRequest = {
  id: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CANCELLED'
  version: number
  kind: string
  department: string | null
  body: string
  createdAt: string
  servicePoint: { id: string; label: string; kind: string }
}

export function fetchRequestQueue(venueId: string, department?: string) {
  const params = new URLSearchParams({ includeResolved: 'true' })
  if (department) params.set('department', department)
  return api<{ items: QueueRequest[]; departments: string[]; counts: Partial<Record<QueueRequest['status'], number>> }>(
    `/v1/venues/${encodeURIComponent(venueId)}/requests/queue?${params}`,
  )
}

export function transitionRequest(
  venueId: string,
  requestId: string,
  to: string,
  expectedVersion: number,
) {
  return api<{ ok: boolean; request: QueueRequest }>(
    `/v1/venues/${encodeURIComponent(venueId)}/requests/${encodeURIComponent(requestId)}/transition`,
    {
      method: 'POST',
      body: JSON.stringify({ to, expectedVersion }),
    },
  )
}

export function nextRequestStatus(status: QueueRequest['status']): string | null {
  if (status === 'OPEN') return 'IN_PROGRESS'
  if (status === 'IN_PROGRESS') return 'RESOLVED'
  return null
}

export type PublishedMenuItem = {
  id: string
  category: string
  subcategory: string | null
  name: string
  available: boolean
  priceMinor: number | null
}

export function fetchPublishedItems(venueId: string) {
  return api<{
    menuVersionId: string
    revision: number
    items: PublishedMenuItem[]
  }>(`/v1/venues/${encodeURIComponent(venueId)}/menu/published-items`)
}

export function setItemAvailability(venueId: string, itemId: string, available: boolean) {
  return api<{ ok: boolean; item: { id: string; name: string; available: boolean } }>(
    `/v1/venues/${encodeURIComponent(venueId)}/menu/items/${encodeURIComponent(itemId)}/availability`,
    {
      method: 'PATCH',
      body: JSON.stringify({ available }),
    },
  )
}

export type VenueDeal = {
  id: string
  title: string
  body: string
  titleEn?: string | null
  bodyEn?: string | null
  active: boolean
  startsAt: string | null
  endsAt: string | null
}

export function fetchDeal(venueId: string) {
  return api<{ deal: VenueDeal | null }>(
    `/v1/venues/${encodeURIComponent(venueId)}/deal`,
  )
}

export function upsertDeal(
  venueId: string,
  payload: {
    title: string
    body?: string
    titleEn?: string | null
    bodyEn?: string | null
    active?: boolean
    startsAt?: string | null
    endsAt?: string | null
  },
) {
  return api<{ deal: VenueDeal }>(`/v1/venues/${encodeURIComponent(venueId)}/deal`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function fetchBranding(venueId: string) {
  return api<{
    name: string
    features: string[]
    brandTagline: string | null
    brandAccent: string | null
    brandLogoUrl: string | null
    locale: string
  }>(`/v1/venues/${encodeURIComponent(venueId)}/branding`)
}

export function updateBranding(
  venueId: string,
  payload: {
    brandTagline?: string | null
    brandAccent?: string | null
    brandLogoUrl?: string | null
    locale?: string
  },
) {
  return api(`/v1/venues/${encodeURIComponent(venueId)}/branding`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function fetchSeason(venueId: string) {
  return api<{ season: { id: string; name: string; active: boolean } | null }>(
    `/v1/venues/${encodeURIComponent(venueId)}/season`,
  )
}

export function upsertSeason(venueId: string, payload: { name: string; active?: boolean }) {
  return api(`/v1/venues/${encodeURIComponent(venueId)}/season`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export type TableLabelItem = {
  id: string
  kind: string
  label: string
  guestLabel: string | null
}

export function fetchTableLabels(venueId: string) {
  return api<{ items: TableLabelItem[] }>(
    `/v1/venues/${encodeURIComponent(venueId)}/table-labels`,
  )
}

export function patchTableLabel(venueId: string, servicePointId: string, guestLabel: string | null) {
  return api(
    `/v1/venues/${encodeURIComponent(venueId)}/table-labels/${encodeURIComponent(servicePointId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ guestLabel }),
    },
  )
}

export type VenuePlanView = {
  venueId: string
  name: string
  vertical: string
  plan: string
  revision: number
  reason: string | null
  effectiveFrom: string
  features: string[]
  history: Array<{
    id: string
    fromPlan: string | null
    toPlan: string
    reason: string
    revision: number
    createdAt: string
    actorStaffUserId: string
  }>
}

export function fetchVenuePlan(venueId: string) {
  return api<VenuePlanView>(`/v1/venues/${encodeURIComponent(venueId)}/plan`)
}

export function assignPlan(venueId: string, payload: { plan: string; reason: string }) {
  return api<{
    venueId: string
    plan: string
    revision: number
    reason: string | null
    features: string[]
    fromPlan: string
  }>(`/v1/venues/${encodeURIComponent(venueId)}/plan`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export type OrgSubscription = {
  id: string
  billedPlan: string
  status: string
  provider: string
  externalId: string | null
  note: string | null
  currentPeriodStart: string | null
  currentPeriodEnd: string | null
}

export type ManualInvoice = {
  id: string
  amountMinor: number
  currency: string
  status: string
  description: string
  note: string | null
  issuedAt: string
  paidAt: string | null
}

export type BillingSyncReport = {
  venueId: string
  slug: string
  vertical: string
  venuePlan: string
  billedPlan: string | null
  expectedFeatures: string[]
  features: string[]
  featureSynced: boolean
  commercialAligned: boolean
  ok: boolean
}

export type VenueBillingView = {
  organizationId: string
  venuePlan: string | null
  subscription: OrgSubscription | null
  invoices: ManualInvoice[]
  sync: BillingSyncReport
}

export function fetchBillingSync(venueId: string) {
  return api<BillingSyncReport>(
    `/v1/venues/${encodeURIComponent(venueId)}/billing/sync`,
  )
}

export function fetchVenueBilling(venueId: string) {
  return api<VenueBillingView>(`/v1/venues/${encodeURIComponent(venueId)}/billing`)
}

export function upsertSubscription(
  venueId: string,
  payload: {
    billedPlan: string
    status?: string
    note?: string | null
    currentPeriodStart?: string | null
    currentPeriodEnd?: string | null
    externalId?: string | null
  },
) {
  return api<{ subscription: OrgSubscription; venuePlan: string | null }>(
    `/v1/venues/${encodeURIComponent(venueId)}/billing/subscription`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  )
}

export function createInvoice(
  venueId: string,
  payload: { amountMinor: number; description: string; note?: string | null },
) {
  return api<{ invoice: ManualInvoice }>(
    `/v1/venues/${encodeURIComponent(venueId)}/billing/invoices`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function markInvoicePaid(venueId: string, invoiceId: string) {
  return api<{ invoice: ManualInvoice }>(
    `/v1/venues/${encodeURIComponent(venueId)}/billing/invoices/${encodeURIComponent(invoiceId)}/paid`,
    { method: 'POST' },
  )
}

export type FeedbackView = {
  venue: { name: string; timezone: string }
  items: Array<{
    id: string; rating: number | null; body: string; contactEmail: string | null
    servicePointId: string | null; status: 'received' | 'notified' | 'archived'; createdAt: string
    servicePoint: { id: string; label: string; guestLabel: string | null; kind: string } | null
  }>
  summary: { total: number; rated: number; averageRating: number | null }
  pagination: { skip: number; take: number; total: number }
}
export type FeedbackFilters = { from: string; to: string; rating: string }
export function fetchFeedback(venueId: string, filters: FeedbackFilters, skip = 0, take = 20) {
  const params = new URLSearchParams({ skip: String(skip), take: String(take) })
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value)
  return api<FeedbackView>(`/v1/venues/${encodeURIComponent(venueId)}/feedback?${params}`)
}
