import { create } from 'zustand'
import { enUS, pt, th } from 'date-fns/locale'

export type Lang = 'pt' | 'en' | 'th'
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: 'pt', label: 'Português', short: 'PT' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'th', label: 'ไทย', short: 'TH' },
]
export type Entry = Partial<Record<Lang, string>> & { pt: string }
export type Dict = Record<string, Entry>

// Every file in ./locales exports `default: Dict` (key -> {pt,en,th}). Merged automatically.
const modules = import.meta.glob<{ default: Dict }>('./locales/*.ts', { eager: true })
const dict: Dict = Object.assign({}, ...Object.values(modules).map((m) => m.default))

const KEY = 'ridelog:lang'
const detect = (): Lang => {
  const saved = localStorage.getItem(KEY) as Lang | null
  if (saved && LANGS.some((l) => l.id === saved)) return saved
  return 'en' // default language is English; the user's choice is persisted
}

interface LangState { lang: Lang; setLang: (l: Lang) => void }
export const useLangStore = create<LangState>((set) => ({
  lang: detect(),
  setLang: (lang) => {
    localStorage.setItem(KEY, lang)
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : lang
    set({ lang })
  },
}))

export const currentLang = () => useLangStore.getState().lang
export const dateLocale = () => ({ pt, en: enUS, th })[currentLang()]
export const intlLocale = () => ({ pt: 'pt-PT', en: 'en-GB', th: 'th-TH-u-ca-gregory' })[currentLang()]

/** Translate. `{name}` placeholders are replaced from vars. Fallback: lang → en → pt → key. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const e = dict[key]
  let s = e ? (e[currentLang()] ?? e.en ?? e.pt) : key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** Hook: subscribes to language so components re-render; returns t. (App also remounts on change.) */
export function useT() {
  useLangStore((s) => s.lang)
  return t
}
export const useLang = () => useLangStore((s) => s.lang)
