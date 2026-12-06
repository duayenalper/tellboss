import type { PlanId, Vertical } from './types'

/** Backend tek otorite — UI yalnız görünürlük. Default deny. */
export type FeatureFlag =
  | 'menu'
  | 'email_feedback'
  | 'ordering'
  | 'kitchen_board'
  | 'request_queue'
  | 'room_requests'
  | 'department_queue'
  | 'guest_portal'
  | 'room_service'
  | 'sold_out'
  | 'deal'
  | 'call_waiter'
  | 'bill_request'
  | 'season_menu'
  | 'table_labels'
  | 'full_branding'
  | 'i18n'
  | 'loyalty'

const STANDART: FeatureFlag[] = ['menu', 'email_feedback']

const PLUS_CAFE: FeatureFlag[] = [
  ...STANDART,
  'ordering',
  'kitchen_board',
  'request_queue',
]

const PLUS_HOTEL: FeatureFlag[] = [
  ...STANDART,
  'room_requests',
  'request_queue',
  'department_queue',
]

const PREMIUM_CAFE: FeatureFlag[] = [
  ...PLUS_CAFE,
  'sold_out',
  'deal',
  'call_waiter',
  'bill_request',
  'season_menu',
  'table_labels',
  'full_branding',
  'i18n',
  'loyalty',
]

const PREMIUM_HOTEL: FeatureFlag[] = [
  ...PLUS_HOTEL,
  'guest_portal',
  'room_service',
  'full_branding',
  'i18n',
  'loyalty',
]

export function featuresFor(plan: PlanId, vertical: Vertical): ReadonlySet<FeatureFlag> {
  if (plan === 'standart') return new Set(STANDART)
  if (plan === 'plus') return new Set(vertical === 'cafe' ? PLUS_CAFE : PLUS_HOTEL)
  return new Set(vertical === 'cafe' ? PREMIUM_CAFE : PREMIUM_HOTEL)
}

export function hasFeature(
  plan: PlanId,
  vertical: Vertical,
  feature: FeatureFlag,
): boolean {
  return featuresFor(plan, vertical).has(feature)
}

/** Sorted feature list for a plan×vertical (API / sync asserts). */
export function sortedFeatures(plan: PlanId, vertical: Vertical): string[] {
  return [...featuresFor(plan, vertical)].sort()
}

/** True when actual flags exactly match the entitlements matrix. */
export function featuresMatchPlan(
  plan: PlanId,
  vertical: Vertical,
  actual: Iterable<string>,
): boolean {
  const expected = sortedFeatures(plan, vertical)
  const got = [...actual].map(String).sort()
  return expected.length === got.length && expected.every((f, i) => f === got[i])
}
