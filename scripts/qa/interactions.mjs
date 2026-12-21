import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const session = await page.context().newCDPSession(page)
await session.send('Emulation.setFocusEmulationEnabled', { enabled: true })
await page.goto(baseUrl, { waitUntil: 'networkidle' })

const primary = page.locator('.button-expand').first()
await primary.hover()
await page.mouse.down()
assert.equal(
  Number(
    await primary.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--button-scale').trim(),
    ),
  ),
  0.96,
)
await page.mouse.up()
await page.mouse.move(0, 0)
const restingPadding = await primary.evaluate(
  (element) => getComputedStyle(element).paddingInlineStart,
)
await primary.hover()
await page.waitForTimeout(250)
const expandedPadding = await primary.evaluate(
  (element) => getComputedStyle(element).paddingInlineStart,
)
assert.notEqual(restingPadding, expandedPadding)
const bounds = await primary.boundingBox()
await page.mouse.move(bounds.x + bounds.width - 4, bounds.y + bounds.height / 2)
await page.waitForFunction(
  () =>
    parseFloat(
      document.querySelector('[data-magnetic]').style.getPropertyValue('--magnetic-x'),
    ) !== 0,
)
assert.notEqual(
  await primary.evaluate((element) => element.style.getPropertyValue('--magnetic-x')),
  '0px',
)

const visual = page.locator('[data-spotlight]').first()
const visualBounds = await visual.boundingBox()
await page.mouse.move(visualBounds.x + 100, visualBounds.y + 100)
await page.waitForTimeout(300)
assert.notEqual(
  await visual.evaluate((element) => element.style.getPropertyValue('--spotlight-x')),
  '',
)
assert.equal(
  await visual.evaluate((element) => getComputedStyle(element, '::after').opacity),
  '1',
)

await page.locator('#services').scrollIntoViewIfNeeded()
const cards = page.locator('#services article')
const titles = page.locator('#services article h3')
assert.equal(await cards.count(), 4)
const firstHeight = await cards
  .nth(0)
  .evaluate((element) => element.getBoundingClientRect().height)
const secondHeight = await cards
  .nth(1)
  .evaluate((element) => element.getBoundingClientRect().height)
assert.equal(firstHeight, secondHeight)

const firstExpand = cards.first().locator('button[aria-controls]')
await firstExpand.click()
assert.equal(await firstExpand.getAttribute('aria-expanded'), 'true')
assert.equal(
  await page.locator('#service-details-0').getAttribute('data-expanded'),
  'true',
)
await firstExpand.click()
assert.equal(await firstExpand.getAttribute('aria-expanded'), 'false')

await page.getByRole('button', { name: 'Sort A–Z' }).click()
await page.waitForTimeout(450)
assert.deepEqual(await titles.allTextContents(), [
  'Brand strategy',
  'Growth & conversion',
  'Product UX',
  'Website design & build',
])
await page.getByRole('button', { name: 'Undo', exact: true }).click()
assert.deepEqual(await titles.allTextContents(), [
  'Brand strategy',
  'Website design & build',
  'Product UX',
  'Growth & conversion',
])

const handles = page.getByRole('button', { name: /Reorder service:/ })
await handles.first().focus()
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(450)
assert.equal(await titles.first().textContent(), 'Website design & build')
await page.getByRole('button', { name: 'Undo', exact: true }).click()

await page.getByRole('button', { name: 'Sort A–Z' }).click()
await page.getByRole('button', { name: 'Studio order' }).click()
await page.waitForTimeout(450)
assert.equal(await titles.first().textContent(), 'Brand strategy')
await page.getByRole('button', { name: 'Undo', exact: true }).click()
await page.waitForTimeout(100)
await handles.first().hover()
await page.mouse.down()
await page.waitForTimeout(120)
const dropBounds = await cards.nth(2).boundingBox()
await page.mouse.move(
  dropBounds.x + dropBounds.width / 2,
  dropBounds.y + dropBounds.height / 2,
  { steps: 12 },
)
await page.waitForTimeout(120)
await page.mouse.up()
await page.waitForTimeout(450)
assert.equal(await titles.nth(1).textContent(), 'Product UX')
await page.getByRole('button', { name: 'Undo', exact: true }).click()

await page.locator('a[href="#faq"]').first().click()
await page.waitForFunction(() => document.querySelector('a[href="#faq"][data-active]'))
assert.ok(await page.locator('a[href="#faq"][data-active]').count())
await page.locator('#faq-button-0').click()
assert.equal(await page.locator('#faq-button-0 .faq-morph.is-open').count(), 1)

const themeToggle = page.locator('button[data-theme]')
await themeToggle.click()
await page.waitForTimeout(400)
assert.equal(await themeToggle.getAttribute('data-theme'), 'dark')
assert.equal(
  await themeToggle
    .locator('.theme-sun')
    .evaluate((element) => getComputedStyle(element).opacity),
  '1',
)
const axeSource = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
await page.evaluate(axeSource)
const darkViolations = await page.evaluate(async () => {
  const results = await window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
  })
  return results.violations.map((violation) => violation.id)
})
assert.deepEqual(darkViolations, [])

const arabic = await browser.newPage({ viewport: { width: 793, height: 900 } })
await arabic.goto(new URL('/ar/', baseUrl).href, { waitUntil: 'networkidle' })
assert.equal(await arabic.locator('html').getAttribute('dir'), 'rtl')
assert.equal(await arabic.locator('header nav').first().isVisible(), false)
assert.equal(await arabic.evaluate(() => document.documentElement.scrollWidth), 793)

const reduced = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  reducedMotion: 'reduce',
})
await reduced.goto(baseUrl, { waitUntil: 'networkidle' })
const reducedPrimary = reduced.locator('[data-magnetic]').first()
const reducedBounds = await reducedPrimary.boundingBox()
await reduced.mouse.move(reducedBounds.x + 20, reducedBounds.y + 20)
assert.equal(
  await reducedPrimary.evaluate((element) =>
    element.style.getPropertyValue('--magnetic-x'),
  ),
  '',
)
assert.equal(
  await reducedPrimary.evaluate((element) =>
    getComputedStyle(element).getPropertyValue('--button-scale').trim(),
  ),
  '1',
)

console.log(
  JSON.stringify(
    {
      buttonPress: true,
      activeSectionIndicator: true,
      expandingCards: true,
      magneticButtons: true,
      mouseSpotlight: true,
      iconMorphing: true,
      animatedSorting: true,
      dragAndDrop: true,
      interruptibleReordering: true,
      undo: true,
      equalCardHeights: [firstHeight, secondHeight],
      darkAxeViolations: darkViolations,
      arabicAt793: true,
      reducedMotion: true,
    },
    null,
    2,
  ),
)
await browser.close()
