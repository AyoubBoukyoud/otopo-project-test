import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { rememberLocale, usePreferences } from './store'

const labels = {
  en: { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' },
  ar: { toDark: 'التبديل إلى المظهر الداكن', toLight: 'التبديل إلى المظهر الفاتح' },
} as const

const controlClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface'

/** Links to the other prerendered locale; the label is the destination language. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { locale } = usePreferences()
  const next = locale === 'ar' ? 'en' : 'ar'
  return (
    <a
      href={next === 'ar' ? '/ar/' : '/'}
      hrefLang={next}
      lang={next}
      onClick={() => rememberLocale(next)}
      className={`${controlClass} px-3.5 ${className}`}
    >
      {next === 'ar' ? 'العربية' : 'English'}
    </a>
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
      data-theme={theme}
      className={`${controlClass} ${className}`}
    >
      <span className="relative size-5" aria-hidden="true">
        <SunIcon className="theme-icon theme-sun size-5" />
        <MoonIcon className="theme-icon theme-moon size-5" />
      </span>
    </button>
  )
}
