import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { usePreferences } from './store'

const labels = {
  en: { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' },
  ar: { toDark: 'التبديل إلى المظهر الداكن', toLight: 'التبديل إلى المظهر الفاتح' },
} as const

const controlClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface'

/** Switches between English and Arabic; the label is the language it switches to. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { locale, setLocale } = usePreferences()
  const next = locale === 'ar' ? 'en' : 'ar'
  return (
    <button
      type="button"
      lang={next}
      onClick={() => setLocale(next)}
      className={`${controlClass} px-3.5 ${className}`}
    >
      {next === 'ar' ? 'العربية' : 'English'}
    </button>
  )
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { locale, theme, setTheme } = usePreferences()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? labels[locale].toLight : labels[locale].toDark}
      className={`${controlClass} ${className}`}
    >
      {isDark ? (
        <SunIcon aria-hidden="true" className="size-5" />
      ) : (
        <MoonIcon aria-hidden="true" className="size-5" />
      )}
    </button>
  )
}
