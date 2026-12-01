// Quick look: node shot.mjs <w> <h> <stop 0-3> <out.png> [query] [waitMs]
// Loads the prototype, scrolls to a stop, lets it run live, takes one frame.
import { chromium } from 'playwright'
const [w, h, stop, out, query = '', wait = '3500'] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 600 ? 2 : 1, hasTouch: +w < 600, isMobile: +w < 600 })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('pageerror', String(e)))
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.text()) })
await page.goto(`http://127.0.0.1:3300/pf-components/preview/showpiece-3/index.html${query ? '?' + query : ''}`)
await page.waitForTimeout(600)
if (!(await page.evaluate(() => window.__sp?.still ?? true))) {
  await page.evaluate((k) => {
    const sp = document.querySelector('#sp'), st = document.querySelector('#stage')
    const p = k === 0 ? 0.005 : window.__sp.pOfStop(k)
    window.scrollTo(0, sp.offsetTop + p * (sp.offsetHeight - st.offsetHeight))
  }, +stop)
  await page.waitForTimeout(+wait)
  console.log(JSON.stringify(await page.evaluate(() => ({ ms: +window.__sp.stats.ms.toFixed(1), q: window.__sp.stats.quality, w: window.__sp.stats.w, h: window.__sp.stats.h, s: +window.__sp.s.toFixed(3) }))))
  await page.screenshot({ path: out })
} else {
  await page.waitForTimeout(1500)
  await page.screenshot({ path: out, fullPage: true })
}
await browser.close()
