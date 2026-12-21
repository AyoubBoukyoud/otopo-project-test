import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pageContent, render } from '../dist-ssr/entry-server.js'

const origin = 'https://otopo.ayoubboukyoud.tech'
const template = await readFile(resolve('dist/index.html'), 'utf8')

function escapeHtml(value) {
  return value.replace(
    /[&<>"]/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character],
  )
}

function setMeta(html, attribute, name, content) {
  const pattern = new RegExp(`(<meta[^>]*${attribute}="${name}"[^>]*content=")[^"]*(")`)
  if (!pattern.test(html)) throw new Error(`Missing metadata: ${name}`)
  return html.replace(pattern, `$1${escapeHtml(content)}$2`)
}

function renderPage(locale) {
  const content = pageContent[locale]
  const path = locale === 'ar' ? '/ar/' : '/'
  let html = template.replace(
    '<div id="root"></div>',
    `<div id="root">${render(locale)}</div>`,
  )
  html = html.replace(
    '<html lang="en">',
    `<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">`,
  )
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(content.documentTitle)}</title>`,
  )
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${origin}${path}$2`)

  const metadata = {
    'name|description': content.metadata.description,
    'property|og:title': content.metadata.socialTitle,
    'property|og:description': content.metadata.socialDescription,
    'property|og:url': `${origin}${path}`,
    'property|og:locale': locale === 'ar' ? 'ar_AR' : 'en_US',
    'property|og:locale:alternate': locale === 'ar' ? 'en_US' : 'ar_AR',
    'property|og:image:alt': content.metadata.imageAlt,
    'name|twitter:title': content.metadata.socialTitle,
    'name|twitter:description': content.metadata.socialDescription,
    'name|twitter:image:alt': content.metadata.imageAlt,
  }
  for (const [key, value] of Object.entries(metadata)) {
    const [attribute, name] = key.split('|')
    html = setMeta(html, attribute, name, value)
  }
  return html
}

for (const locale of ['en', 'ar']) {
  const output = resolve(locale === 'ar' ? 'dist/ar/index.html' : 'dist/index.html')
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, renderPage(locale))
}
