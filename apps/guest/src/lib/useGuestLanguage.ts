import { useEffect, useState } from 'react'
import { langFromLocale, type GuestLang } from './i18n'

export function useGuestLanguage(slug: string, enabled: boolean, locale?: string) {
  const key = `tellboss-language:${slug}`
  const [choice, setChoice] = useState<{ slug: string; lang: GuestLang } | null>(null)
  let saved: string | null = null
  try { saved = localStorage.getItem(key) } catch { /* optional storage */ }
  const language = choice?.slug === slug ? choice.lang : saved === 'tr' || saved === 'en' ? saved : langFromLocale(locale)
  const lang: GuestLang = enabled ? language : 'tr'
  useEffect(() => { document.documentElement.lang = lang; return () => { document.documentElement.lang = 'tr' } }, [lang])
  function setLang(next: GuestLang) {
    if (!enabled) return
    setChoice({ slug, lang: next })
    try { localStorage.setItem(key, next) } catch { /* optional storage */ }
  }
  return { lang, setLang, enabled }
}
