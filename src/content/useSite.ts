import { usePreferences } from '../preferences/store'
import { site, type SiteContent } from './site'
import { siteAr } from './site.ar'

const content: Record<'en' | 'ar', SiteContent> = { en: site, ar: siteAr }

/** The page copy for the visitor's chosen language. */
export function useSite() {
  return content[usePreferences().locale]
}
