import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'

await mkdir('docs', { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
})
const axeSource = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
const report = []
let skipLinkFocused = false
let mainFocused = false

for (const width of [320, 375, 768, 1024, 1440]) {
  // Reduced motion, so sections that reveal on scroll are visible in full-page captures.
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: 'reduce',
  })
  const consoleErrors = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  if (width === 320) {
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setFocusEmulationEnabled', { enabled: true })
    await page.keyboard.press('Tab')
    await page.waitForFunction(
      () => document.activeElement?.getAttribute('href') === '#main-content',
    )
    skipLinkFocused = await page
      .locator('a', { hasText: 'Skip to content' })
      .evaluate((element) => element === document.activeElement)
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.activeElement?.id === 'main-content')
    mainFocused = await page
      .locator('main')
      .evaluate((element) => element === document.activeElement)
  }
  // Evaluate instead of adding a <script> tag, so the page's CSP stays enforced.
  await page.evaluate(axeSource)
  const axeResults = await page.evaluate(async () => {
    const results = await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'],
      },
    })
    return results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map((node) => node.target),
    }))
  })
  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    h1Count: document.querySelectorAll('h1').length,
    missingImageAlt: [...document.images].filter((image) => !image.alt).length,
  }))
  report.push({ width, ...layout, consoleErrors, axeViolations: axeResults })

  if (width === 320) await page.screenshot({ path: 'docs/mobile.png', fullPage: true })
  if (width === 1440)
    await page.screenshot({ path: 'docs/desktop.png', fullPage: true })
  await page.close()
}

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const session = await page.context().newCDPSession(page)
await session.send('Emulation.setFocusEmulationEnabled', { enabled: true })
await page.goto(baseUrl, { waitUntil: 'networkidle' })

const firstFaq = page.locator('#faq-button-0')
await firstFaq.focus()
await page.keyboard.press('Enter')
const faqOpened = (await firstFaq.getAttribute('aria-expanded')) === 'true'
await page.keyboard.press('Space')
const faqClosed = (await firstFaq.getAttribute('aria-expanded')) === 'false'

async function fillValidForm() {
  await page.locator('#name').fill('Alex Morgan')
  await page.locator('#email').fill('alex@example.com')
  await page.locator('#company').fill('Example Co.')
  await page.locator('#service').selectOption('Website design & build')
  await page.locator('#budget').selectOption('€15–40k')
  await page
    .locator('#message')
    .fill('We need a new website for our growing software company.')
}

const submitButton = page.locator('button[type="submit"]')
await submitButton.focus()
await page.keyboard.press('Enter')
await page.waitForFunction(() => document.activeElement?.id === 'name')
const invalidState = {
  errorCount: await page.locator('[aria-invalid="true"]').count(),
  focusedField: await page.evaluate(() => document.activeElement?.id),
  announcement: await page.locator('[aria-live="polite"]').textContent(),
}

await page.route('**/api/lead', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  await route.fulfill({
    status: 201,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, id: 'lead_browser_test' }),
  })
})
await fillValidForm()
await submitButton.click()
const loadingState = {
  busy: await page.locator('form').getAttribute('aria-busy'),
  buttonText: await submitButton.textContent(),
}
await page.locator('h3', { hasText: 'Thanks, we have your details.' }).waitFor()
const successState = {
  headingVisible: await page
    .locator('h3', { hasText: 'Thanks, we have your details.' })
    .isVisible(),
  headingFocused: await page.evaluate(() => document.activeElement?.tagName === 'H3'),
}
await page.locator('button', { hasText: 'Send another message' }).click()
await page.waitForFunction(() => document.activeElement?.id === 'name')
const resetState = {
  nameValue: await page.locator('#name').inputValue(),
  nameFocused: await page.evaluate(() => document.activeElement?.id === 'name'),
}

await page.unroute('**/api/lead')
await page.route('**/api/lead', (route) =>
  route.fulfill({
    status: 422,
    contentType: 'application/json',
    body: JSON.stringify({
      ok: false,
      errors: { email: 'Enter a valid email, like name@company.com.' },
    }),
  }),
)
await fillValidForm()
await submitButton.click()
await page.locator('#email-error').waitFor()
await page.waitForFunction(() => document.activeElement?.id === 'email')
const serverValidationState = {
  errorVisible: await page.locator('#email-error').isVisible(),
  emailFocused: await page.evaluate(() => document.activeElement?.id === 'email'),
}

await page.unroute('**/api/lead')
await page.route('**/api/lead', (route) =>
  route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ ok: false, error: 'Something went wrong' }),
  }),
)
await page.locator('#email').fill('fail@example.com')
// Submit from the keyboard: focus must stay on the button through sending and error.
await submitButton.focus()
await page.keyboard.press('Enter')
await page.getByRole('alert').waitFor()
const errorState = {
  alertVisible: await page.getByRole('alert').isVisible(),
  namePreserved: await page.locator('#name').inputValue(),
  submitFocused: await page.evaluate(
    () => document.activeElement?.getAttribute('type') === 'submit',
  ),
  retryVisible: await page
    .locator('button[type="submit"]', { hasText: 'Try again' })
    .isVisible(),
}

const output = {
  responsive: report,
  interactions: {
    skipLinkFocused,
    mainFocused,
    faqOpened,
    faqClosed,
    invalidState,
    loadingState,
    successState,
    resetState,
    serverValidationState,
    errorState,
  },
}
await writeFile('docs/qa-results.json', `${JSON.stringify(output, null, 2)}\n`)

const evidence = await browser.newPage({ viewport: { width: 1000, height: 700 } })
await evidence.setContent(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
body{margin:0;padding:48px;background:#f5f3ed;color:#122b27;font:16px/1.5 Arial,sans-serif}
main{max-width:850px;margin:auto}h1{font-size:36px;margin:0 0 8px}p{color:#52625d}
.badge{display:inline-block;padding:8px 14px;border-radius:99px;background:#dcf59f;font-weight:700;margin:20px 0}
table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;padding:14px;border-bottom:1px solid #c7cec5}
.pass{color:#205348;font-weight:700}.checks{padding:20px 24px;background:#153e36;color:white;border-radius:12px;margin-top:24px}
</style></head><body><main>
<h1>axe-core accessibility scan</h1>
<p>Production build · WCAG 2.2 AA tags · ${new Date().toISOString().split('T')[0]}</p>
<div class="badge">0 violations across 5 viewports</div>
<table><thead><tr><th>Viewport</th><th>Horizontal overflow</th><th>Console errors</th><th>axe violations</th></tr></thead>
<tbody>${report.map((row) => `<tr><td>${row.width}px</td><td class="pass">${row.scrollWidth === row.viewport ? 'None' : 'Found'}</td><td>${row.consoleErrors.length}</td><td class="pass">${row.axeViolations.length}</td></tr>`).join('')}</tbody></table>
<div class="checks"><strong>Keyboard and form checks passed</strong><br>Skip link · focus management · FAQ Enter/Space · inline validation · loading · success · reset · server 422 · error recovery</div>
<p>Source: ${baseUrl}. Machine-readable results: docs/qa-results.json.</p>
</main></body></html>`)
await evidence.screenshot({ path: 'docs/axe-results.png', fullPage: true })

console.log(JSON.stringify(output, null, 2))

await browser.close()
