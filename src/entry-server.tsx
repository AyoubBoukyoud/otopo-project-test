import { renderToString } from 'react-dom/server'
import App from './App'
import { site } from './content/site'
import { siteAr } from './content/site.ar'
import { setServerLocale, type Locale } from './preferences/store'

export const pageContent = { en: site, ar: siteAr }

export function render(locale: Locale) {
  setServerLocale(locale)
  return renderToString(<App />)
}
