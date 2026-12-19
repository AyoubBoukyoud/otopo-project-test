import type { Locale } from '../preferences/store'

// Arabic text with Western digits, matching the numbers people type into the form.
const intlLocale: Record<Locale, string> = { en: 'en-GB', ar: 'ar-u-nu-latn' }

const cache = new Map<string, Intl.RelativeTimeFormat | Intl.DateTimeFormat>()

function formatter<T extends Intl.RelativeTimeFormat | Intl.DateTimeFormat>(
  key: string,
  create: () => T,
) {
  if (!cache.has(key)) cache.set(key, create())
  return cache.get(key) as T
}

/** "just now", "12 minutes ago", "3 hours ago", "yesterday", then "14 Dec". */
export function timeAgo(
  iso: string,
  locale: Locale,
  justNow: string,
  now = Date.now(),
) {
  const relative = formatter(
    `rel-${locale}`,
    () => new Intl.RelativeTimeFormat(intlLocale[locale], { numeric: 'auto' }),
  )
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000)
  const abs = Math.abs(seconds)
  if (abs < 45) return justNow
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute')
  if (abs < 86_400) return relative.format(Math.round(seconds / 3600), 'hour')
  if (abs < 7 * 86_400) return relative.format(Math.round(seconds / 86_400), 'day')
  return formatter(
    `short-${locale}`,
    () =>
      new Intl.DateTimeFormat(intlLocale[locale], { day: 'numeric', month: 'short' }),
  ).format(new Date(iso))
}

export function formatDate(iso: string, locale: Locale) {
  return formatter(
    `full-${locale}`,
    () =>
      new Intl.DateTimeFormat(intlLocale[locale], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
  ).format(new Date(iso))
}
