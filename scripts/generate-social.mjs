import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const font = await readFile(
  'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
)
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
})

await page.setContent(`<!doctype html>
<html>
  <head>
    <style>
      @font-face {
        font-family: Geist;
        src: url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');
        font-weight: 100 900;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        width: 1200px;
        height: 630px;
        overflow: hidden;
        color: #f8faf5;
        background: #5145cd;
        font-family: Geist, sans-serif;
        position: relative;
      }
      .orb {
        position: absolute;
        width: 660px;
        height: 660px;
        right: -170px;
        top: -250px;
        border-radius: 50%;
        background: #685de0;
      }
      .brand {
        position: absolute;
        left: 80px;
        top: 64px;
        display: flex;
        align-items: center;
        gap: 24px;
        font-size: 42px;
        font-weight: 590;
        letter-spacing: -1.4px;
      }
      .brand svg { width: 68px; height: 68px; flex: none; }
      h1 {
        position: absolute;
        left: 80px;
        top: 218px;
        margin: 0;
        font-size: 78px;
        line-height: 1.04;
        letter-spacing: -3.6px;
        font-weight: 570;
      }
      h1 span { display: block; }
      h1 span:first-child { color: #e4e1ff; }
      .subtitle {
        position: absolute;
        left: 80px;
        bottom: 70px;
        color: #d0cfea;
        font-size: 27px;
        letter-spacing: -.3px;
      }
    </style>
  </head>
  <body>
    <div class="orb"></div>
    <div class="brand">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#e4e1ff"/>
        <path d="M14 44V20h7l11 14 11-14h7v24h-8V31L32 44 22 31v13z" fill="#5145cd"/>
      </svg>
      <span>Morrowline Studio</span>
    </div>
    <h1><span>Websites that turn</span><span>visitors into clients.</span></h1>
    <div class="subtitle">Strategy · Design · Development</div>
  </body>
</html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og-image.png' })

for (const [name, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<!doctype html>
    <style>html, body { margin: 0; width: 100%; height: 100%; } svg { display: block; width: 100%; height: 100%; }</style>
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill="#5145cd"/>
      <path d="M14 44V20h7l11 14 11-14h7v24h-8V31L32 44 22 31v13z" fill="#e4e1ff"/>
    </svg>`)
  await page.screenshot({ path: `public/${name}` })
}

await browser.close()
