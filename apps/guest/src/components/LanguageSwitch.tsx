import type { GuestLang } from '../lib/i18n'

export function LanguageSwitch({ lang, setLang }: { lang: GuestLang; setLang: (lang: GuestLang) => void }) {
  return <div className="guest-lang" aria-label="Language / Dil">
    <button type="button" aria-pressed={lang === 'tr'} className={lang === 'tr' ? 'is-active' : undefined} onClick={() => setLang('tr')}>TR</button>
    <button type="button" aria-pressed={lang === 'en'} className={lang === 'en' ? 'is-active' : undefined} onClick={() => setLang('en')}>EN</button>
  </div>
}
