export type GuestLang = 'tr' | 'en'

const STRINGS = {
  tr: {
    digitalMenu: 'Dijital menü',
    table: 'masa',
    dayDeal: 'Günün fırsatı',
    callWaiter: 'Garson çağır',
    askBill: 'Hesap iste',
    sending: 'Gönderiliyor…',
    feedback: 'Geri bildirim gönder',
    loyalty: 'Sadakat',
    season: 'Sezon',
  },
  en: {
    digitalMenu: 'Digital menu',
    table: 'table',
    dayDeal: 'Today’s deal',
    callWaiter: 'Call waiter',
    askBill: 'Ask for bill',
    sending: 'Sending…',
    feedback: 'Send feedback',
    loyalty: 'Loyalty',
    season: 'Season',
  },
} as const

export function t(lang: GuestLang, key: keyof (typeof STRINGS)['tr']) {
  return STRINGS[lang][key]
}

export function langFromLocale(locale: string | undefined): GuestLang {
  return locale?.toLowerCase().startsWith('en') ? 'en' : 'tr'
}
