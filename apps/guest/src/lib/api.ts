const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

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
