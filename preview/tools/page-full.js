// One clean full-page image of the local home page per size, with the fixed
// pieces (nav, corner links, scroll-to-top, dev badge) hidden so they do not
// repeat down the stitched page. For the page-order strip.
// Usage: node preview/tools/page-full.js [url] [outDir]
const { chromium } = require('@playwright/test')
const path = require('path')
const url = process.argv[2] || 'http://localhost:3301'
const out = process.argv[3] || path.join(__dirname, '..', 'shots')

;(async () => {
  const browser = await chromium.launch()
  for (const [name, viewport, mobile] of [
    ['desktop', { width: 1440, height: 900 }, false],
    ['phone', { width: 390, height: 844 }, true],
  ]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark', isMobile: mobile, hasTouch: mobile })
    const page = await ctx.newPage()
    await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 })
    await page.waitForTimeout(5000)
    let h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < h; y += 400) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(350)
      h = await page.evaluate(() => document.documentElement.scrollHeight)
    }
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('body *')) {
        if (getComputedStyle(el).position === 'fixed') el.style.visibility = 'hidden'
      }
      document.querySelector('nextjs-portal')?.remove()
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(out, `${name}-clean.png`), fullPage: true })
    console.log(name, h)
    await ctx.close()
  }
  await browser.close()
})()
