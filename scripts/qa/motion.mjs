import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
})

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto(baseUrl, { waitUntil: 'networkidle' })
const animations = await page.evaluate(() => ({
  hero: getComputedStyle(document.querySelector('h1')).animationName,
  chart: getComputedStyle(document.querySelector('.chart-bar')).animationName,
  progress: getComputedStyle(document.querySelector('.scroll-progress')).animationName,
}))
assert.equal(animations.hero, 'rise')
assert.equal(animations.chart, 'grow-bar')
assert.equal(animations.progress, 'progress')

await page.locator('#results').scrollIntoViewIfNeeded()
await page.waitForTimeout(1100)
const stats = await page
  .locator('#results dd span[aria-hidden="true"]')
  .allTextContents()
assert.deepEqual(stats, ['48', '4.9/5', '+37%', '8'])

const reducedPage = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  reducedMotion: 'reduce',
})
await reducedPage.goto(baseUrl, { waitUntil: 'networkidle' })
const reduced = await reducedPage.evaluate(() => {
  const reveal = document.querySelector('.reveal')
  const style = getComputedStyle(reveal)
  return { animation: style.animationName, opacity: style.opacity }
})
assert.equal(reduced.animation, 'none')
assert.equal(reduced.opacity, '1')

console.log(JSON.stringify({ animations, stats, reducedMotion: reduced }, null, 2))
await browser.close()
