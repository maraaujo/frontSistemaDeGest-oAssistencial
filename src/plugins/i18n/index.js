import { createI18n } from 'vue-i18n'
import en from './messages/en'
import { appConfig } from '@appConfig'

const messages = {
  en,
}

export default createI18n({
  legacy: false,
  locale: appConfig.defaultLocale.value,
  fallbackLocale: 'en',
  messages,
})
