// node tour.mjs <w> <h> <prefix> [query] [stops e.g. 0,1,2,3] [waitMs]: one live frame at each stop
import { chromium } from 'playwright'
const [w, h, prefix, query = 'q=1', stops = '0,1,2,3', wait = '5000'] = process.argv.slice(2)
const dir = new URL('../frames/', import.meta.url).pathname
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const phone = +w < 600
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('pageerror', String(e)))
page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()) })
await page.goto(`http://127.0.0.1:3300/pf-components/preview/showpiece-3/index.html?${query}`)
await page.waitForTimeout(600)
for (const k of stops.split(',')) {
  await page.evaluate((k) => {
    const sp = document.querySelector('#sp'), st = document.querySelector('#stage')
    const p = k < 0.01 ? 0.005 : Number.isInteger(k) ? window.__sp.pOfStop(k) : k / 10
    window.scrollTo(0, sp.offsetTop + p * (sp.offsetHeight - st.offsetHeight))
  }, +k)
  await page.waitForTimeout(+wait)
  console.log(k, JSON.stringify(await page.evaluate(() => ({ ms: +window.__sp.stats.ms.toFixed(1), q: window.__sp.stats.quality, w: window.__sp.stats.w, h: window.__sp.stats.h, s: +window.__sp.s.toFixed(3) }))))
  await page.screenshot({ path: `${dir}${prefix}-${k}.png` })
}
await browser.close()
