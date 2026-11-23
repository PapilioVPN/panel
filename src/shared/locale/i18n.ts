import { watch } from 'vue'
import { createI18n } from 'vue-i18n'

const storageKey = 'papilio.locale'
export const locales = ['fa', 'en'] as const
export type PanelLocale = (typeof locales)[number]

const directions: Record<PanelLocale, 'rtl' | 'ltr'> = { fa: 'rtl', en: 'ltr' }

function isPanelLocale(value: string | null): value is PanelLocale {
  return locales.some(locale => locale === value)
}

export function createPanelI18n() {
  const preference = localStorage.getItem(storageKey)
  const i18n = createI18n({
    legacy: false,
    locale: isPanelLocale(preference) ? preference : 'fa',
    fallbackLocale: 'en',
  })

  watch(i18n.global.locale, locale => {
    if (!isPanelLocale(locale)) return
    document.documentElement.lang = locale
    document.documentElement.dir = directions[locale]
    localStorage.setItem(storageKey, locale)
  }, { immediate: true })

  return i18n
}
