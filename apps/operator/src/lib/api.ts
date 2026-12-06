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
  status: 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
  version: number
  note: string | null
  createdAt: string
  servicePoint: { id: string; label: string; kind: string }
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
    default:
      return status
  }
}
