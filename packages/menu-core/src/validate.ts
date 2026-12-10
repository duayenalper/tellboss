import { MENU_PACKAGE_SCHEMA, TellBossMenuFile, TellBossMenuFileSchema } from './schema'

export type MenuValidationError = {
  code: 'invalid_json' | 'schema_mismatch' | 'empty_menu' | 'too_large'
  message: string
  details?: unknown
}

export type MenuValidationResult =
  | { ok: true; menu: TellBossMenuFile }
  | { ok: false; error: MenuValidationError }

const MAX_BYTES = 12 * 1024 * 1024

export function parseMenuJson(raw: string): MenuValidationResult {
  if (new TextEncoder().encode(raw).length > MAX_BYTES) {
    return { ok: false, error: { code: 'too_large', message: 'menu_payload_too_large' } }
  }
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch (err) {
    return {
      ok: false,
      error: { code: 'invalid_json', message: 'invalid_json', details: String(err) },
    }
  }
  // The envelope is a file transport format, not an authorization mechanism.
  // Existing canonical menu validation applies identically to the embedded menu.
  if (typeof data === 'object' && data !== null && 'schema' in data && data.schema === MENU_PACKAGE_SCHEMA) {
    return validateMenu('menu' in data ? data.menu : undefined)
  }
  return validateMenu(data)
}

export function validateMenu(data: unknown): MenuValidationResult {
  const parsed = TellBossMenuFileSchema.safeParse(data)
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: 'schema_mismatch',
        message: 'schema_mismatch',
        details: parsed.error.flatten(),
      },
    }
  }
  const itemCount = parsed.data.categories.reduce(
    (n, c) => n + c.sections.reduce((m, s) => m + s.items.length, 0),
    0,
  )
  if (itemCount < 1) {
    return { ok: false, error: { code: 'empty_menu', message: 'empty_menu' } }
  }
  return { ok: true, menu: parsed.data }
}
