import { useSyncExternalStore } from 'react'

export type Locale = 'en' | 'ar'
export type Theme = 'light' | 'dark'

const LANG_KEY = 'otopo-lang'
const THEME_KEY = 'otopo-theme'
const themeColors: Record<Theme, string> = { light: '#f5f3ed', dark: '#0f1816' }

type Preferences = { locale: Locale; theme: Theme }

const listeners = new Set<() => void>()
const root = document.documentElement
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function read(): Preferences {
  return {
    locale: root.lang === 'ar' ? 'ar' : 'en',
    theme: root.classList.contains('dark') ? 'dark' : 'light',
  }
}

let snapshot = read()

function emit() {
  const next = read()
  if (next.locale === snapshot.locale && next.theme === snapshot.theme) return
  snapshot = next
  for (const listener of listeners) listener()
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Private modes can block storage; the choice then lasts for this page only.
  }
}

function stored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function applyLocale(locale: Locale) {
  root.lang = locale
  root.dir = locale === 'ar' ? 'rtl' : 'ltr'
}

function applyTheme(theme: Theme) {
  root.classList.toggle('dark', theme === 'dark')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themeColors[theme])
}

export function setLocale(locale: Locale) {
  store(LANG_KEY, locale)
  applyLocale(locale)
  emit()
}

export function setTheme(theme: Theme) {
  store(THEME_KEY, theme)
  applyTheme(theme)
  emit()
}

// Follow the operating system until the visitor picks a theme themselves.
systemDark.addEventListener('change', (event) => {
  if (stored(THEME_KEY)) return
  applyTheme(event.matches ? 'dark' : 'light')
  emit()
})

// Keep other open tabs (for example the site and /admin) in step.
window.addEventListener('storage', (event) => {
  if (event.key === LANG_KEY) applyLocale(event.newValue === 'ar' ? 'ar' : 'en')
  if (event.key === THEME_KEY) {
    applyTheme(
      event.newValue === 'dark' || (!event.newValue && systemDark.matches)
        ? 'dark'
        : 'light',
    )
  }
  emit()
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePreferences() {
  const preferences = useSyncExternalStore(subscribe, () => snapshot)
  return { ...preferences, setLocale, setTheme }
}
