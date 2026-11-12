// Stage 1 "look" tool: walks the local home page at desktop and phone sizes,
// saves one viewport slice per screen and one stitched full-page image, and
// prints where each section starts and how tall it is.
// Usage: node preview/tools/shoot-site.js [url] [outDir]
const { chromium } = require('@playwright/test')
const path = require('path')
const fs = require('fs')
const url = process.argv[2] || 'http://localhost:3301'
const out = process.argv[3] || path.join(__dirname, '..', 'shots')
fs.mkdirSync(out, { recursive: true })

async function run(browser, name, viewport, mobile) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    colorScheme: 'dark',
    isMobile: mobile,
    hasTouch: mobile,
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)))
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 }).catch((e) => errors.push(String(e)))
  await page.waitForTimeout(6000)
  await page.screenshot({ path: path.join(out, `${name}-first.png`) })
  let h = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < h; y += viewport.height) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(600)
    h = await page.evaluate(() => document.documentElement.scrollHeight)
  }
  const sections = await page.evaluate(() => {
    const pick = (sel, id) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { id, top: Math.round(r.top + window.scrollY), h: Math.round(r.height) }
    }
    return [
      pick('#home', 'hero'),
      pick('#about', 'about'),
      pick('#about .grid, #about [class*="grid-cols"]', 'bento'),
      pick('#projects', 'projects'),
      pick('#experience', 'experience'),
      pick('#contact', 'contact+footer'),
    ]
  })
  let i = 0
  for (let y = 0; y < h; y += viewport.height) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(out, `${name}-${String(i).padStart(2, '0')}.png`) })
    i++
  }
  console.log(JSON.stringify({ name, pageHeight: h, slices: i, sections, errors }))
  await ctx.close()
}

;(async () => {
  const browser = await chromium.launch()
  await run(browser, 'desktop', { width: 1440, height: 900 }, false)
  await run(browser, 'phone', { width: 390, height: 844 }, true)
  await browser.close()
})()
