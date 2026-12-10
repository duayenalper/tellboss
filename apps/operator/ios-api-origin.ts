// Native build configuration is deliberately distinct from the web proxy.
export function resolveIosApiOrigin(value: string | undefined): string {
  if (!value || value.trim() !== value) throw new Error('TELLBOSS_IOS_API_ORIGIN_required')
  let url: URL
  try { url = new URL(value) } catch { throw new Error('TELLBOSS_IOS_API_ORIGIN_invalid') }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' ||
      url.search || url.hash || (value !== url.origin && value !== url.origin + '/')) {
    throw new Error('TELLBOSS_IOS_API_ORIGIN_invalid')
  }
  return url.origin
}
