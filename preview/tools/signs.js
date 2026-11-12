// Look at each sign after it has had time to build (live, 4s after arriving).
// Usage: node preview/tools/signs.js [phone]
const { chromium } = require('@playwright/test')
const path = require('path')
const phone = process.argv[2] === 'phone'
;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.log('page error:', e.message))
  await page.goto('http://localhost:3300/pf-flow/preview/feel/living-grid.html')
  await page.waitForTimeout(1500)
  for (const name of ['wren', 'play', 'rank', 'dino', 'mail']) {
    const y = await page.evaluate((nm) => { const el = document.querySelector(`[data-sign="${nm}"]`); const y = Math.round(el.getBoundingClientRect().top + scrollY - innerHeight * 0.18); scrollTo({ top: y, behavior: 'smooth' }); return y }, name)
    await page.waitForTimeout(4200)
    console.log(name, await page.evaluate(() => window.__forms()))
    await page.screenshot({ path: path.join(__dirname, '..', 'feel', 'frames', `sign-${phone ? 'p-' : ''}${name}.png`), clip: phone ? { x: 0, y: 60, width: 390, height: 520 } : { x: 60, y: 100, width: 900, height: 400 } })
  }
  await browser.close()
})()
