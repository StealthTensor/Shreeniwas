import i18n, { type Resource } from 'i18next'
import { initReactI18next } from 'react-i18next'
import { NAMESPACES, isLanguageCode, type LanguageCode } from './languages'

// Every locales/<lng>/<ns>.json is picked up automatically — add a file, it's live.
const modules = import.meta.glob<Record<string, unknown>>('./locales/*/*.json', { eager: true, import: 'default' })

const resources: Resource = {}
for (const [path, data] of Object.entries(modules)) {
  const match = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/)
  if (!match) continue
  const [, lng, ns] = match as unknown as [string, string, string]
  resources[lng] = { ...(resources[lng] ?? {}), [ns]: data }
}

function savedLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem('sw-prefs')
    const lng = raw ? (JSON.parse(raw) as { state?: { language?: unknown } }).state?.language : undefined
    return isLanguageCode(lng) ? lng : 'en'
  } catch {
    return 'en'
  }
}

void i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage(),
  fallbackLng: 'en',
  ns: [...NAMESPACES],
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  returnNull: false,
})

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})
document.documentElement.lang = i18n.language

export default i18n
