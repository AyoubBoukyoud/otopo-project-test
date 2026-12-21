import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000'

for (const locale of ['en', 'ar']) {
  const path = locale === 'ar' ? '/ar/' : '/'
  const response = await fetch(new URL(path, baseUrl))
  const html = await response.text()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('x-frame-options'), 'DENY')
  assert.equal(response.headers.get('cross-origin-opener-policy'), 'same-origin')
  assert.ok(html.includes('<h1'))
  assert.ok(!html.includes('<div id="root"></div>'))
  assert.ok(
    html.includes(`<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">`),
  )
  assert.ok(html.includes(`href="https://otopo.ayoubboukyoud.tech${path}"`))
  assert.equal((html.match(/rel="alternate"\s+hreflang=/g) ?? []).length, 3)
  assert.ok(
    html.includes(
      locale === 'ar'
        ? 'مواقع تحوّل الزوار إلى عملاء.'
        : 'Websites that turn visitors into clients.',
    ),
  )
}

for (const path of ['/privacy/', '/ar/privacy/']) {
  const response = await fetch(new URL(path, baseUrl))
  assert.equal(response.status, 200)
  assert.ok((await response.text()).includes('<h1'))
}
const missing = await fetch(new URL('/does-not-exist', baseUrl))
assert.equal(missing.status, 404)
assert.ok((await missing.text()).includes('/privacy.css'))
const robots = await (await fetch(new URL('/robots.txt', baseUrl))).text()
assert.ok(!robots.includes('Disallow: /admin'))
const sitemap = await (await fetch(new URL('/sitemap.xml', baseUrl))).text()
assert.ok(sitemap.includes('/ar/'))
assert.equal((await fetch(new URL('/site.webmanifest', baseUrl))).status, 200)
assert.equal((await fetch(new URL('/icon-512.png', baseUrl))).status, 200)

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const consoleErrors = []
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text())
})
await page.goto(baseUrl, { waitUntil: 'networkidle' })
await page.locator('a[hreflang="ar"]').first().click()
await page.waitForURL('**/ar/')
assert.equal(await page.locator('html').getAttribute('dir'), 'rtl')
assert.ok(
  await page
    .locator('h1')
    .textContent()
    .then((text) => text.includes('مواقع')),
)
await page.locator('a[hreflang="en"]').first().click()
await page.waitForURL((url) => url.pathname === '/')
assert.deepEqual(consoleErrors, [])

const noScript = await browser.newPage({ javaScriptEnabled: false })
await noScript.goto(new URL('/ar/', baseUrl).href)
assert.ok((await noScript.locator('h1').textContent()).includes('مواقع'))

const arabicFirstVisit = await browser.newPage({ locale: 'ar' })
await arabicFirstVisit.goto(baseUrl, { waitUntil: 'networkidle' })
assert.equal(new URL(arabicFirstVisit.url()).pathname, '/ar/')

console.log(
  JSON.stringify(
    {
      staticEnglishAndArabic: true,
      localizedMetadataAndHreflang: true,
      privacyPages: true,
      branded404: true,
      securityHeaders: true,
      manifestAndIcons: true,
      hydrationConsoleErrors: consoleErrors,
      languageLinks: true,
      worksWithoutJavaScript: true,
      arabicFirstVisit: true,
    },
    null,
    2,
  ),
)
await browser.close()
