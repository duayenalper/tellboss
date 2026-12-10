export type GuestLang = 'tr' | 'en'

const STRINGS = {
  tr: {
    digitalMenu: 'Dijital menü',
    table: 'masa',
    room: 'oda',
    dayDeal: 'Günün fırsatı',
    callWaiter: 'Garson çağır',
    askBill: 'Hesap iste',
    sending: 'Gönderiliyor…',
    feedback: 'Geri bildirim gönder',
    loyalty: 'Sadakat',
    season: 'Sezon',
    guestPortal: 'Misafir portalı',
    roomService: 'Oda servisi',
    roomRequest: 'Oda isteği',
    hotelServices: 'Otel hizmetleri',
    menu: 'Menü',
    feedbackShort: 'Geri bildirim',
  },
  en: {
    digitalMenu: 'Digital menu',
    table: 'table',
    room: 'room',
    dayDeal: 'Today’s deal',
    callWaiter: 'Call waiter',
    askBill: 'Ask for bill',
    sending: 'Sending…',
    feedback: 'Send feedback',
    loyalty: 'Loyalty',
    season: 'Season',
    guestPortal: 'Guest portal',
    roomService: 'Room service',
    roomRequest: 'Room request',
    hotelServices: 'Hotel services',
    menu: 'Menu',
    feedbackShort: 'Feedback',
  },
} as const

export function t(lang: GuestLang, key: keyof (typeof STRINGS)['tr']) {
  return STRINGS[lang][key]
}

export function langFromLocale(locale: string | undefined): GuestLang {
  return locale?.toLowerCase().startsWith('en') ? 'en' : 'tr'
}

/** Translations are authored by the venue; missing translations fall back to Turkish. */
export function localized(lang: GuestLang, original: string, english?: string | null) {
  return lang === 'en' && english?.trim() ? english : original
}
