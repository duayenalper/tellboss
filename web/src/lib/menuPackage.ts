import type { TellBossMenuFile } from './menuSchema'

/** Transport envelope only; not encryption, access control or a publishable page. */
export const MENU_PACKAGE_SCHEMA = 'tellboss-menu-package/v1' as const

export function packMenuFile(menu: TellBossMenuFile) {
  return { schema: MENU_PACKAGE_SCHEMA, menu }
}

export function menuPackageFileName(venueName: string) {
  const slug =
    venueName
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'isletme'
  return `tellboss-menu-${slug}.menu`
}
