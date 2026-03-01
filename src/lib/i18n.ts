import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import common from '@/locales/en/common.json'
import auth from '@/locales/en/auth.json'
import tickets from '@/locales/en/tickets.json'
import documents from '@/locales/en/documents.json'
import projects from '@/locales/en/projects.json'
import errors from '@/locales/en/errors.json'

const resources = {
  en: {
    common,
    auth,
    tickets,
    documents,
    projects,
    errors,
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  defaultNS: 'common',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
