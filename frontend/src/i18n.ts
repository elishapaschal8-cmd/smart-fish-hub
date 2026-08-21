import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import sw from './locales/sw.json'

export default createI18n({
  legacy: false,
  locale: 'sw',
  fallbackLocale: 'en',
  globalInjection: true,
  messages: {
    en,
    sw,
  },
})
