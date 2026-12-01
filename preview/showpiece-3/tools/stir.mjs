// node stir.mjs <w> <h> <stop> <out> [query]: go to a stop, stir the water with the mouse, take frames
import { chromium } from 'playwright'
const [w, h, stop, out, query = 'q=0.6'] = process.argv.slice(2)
const dir = new URL('../frames/', import.meta.url).pathname
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const page = await (await browser.newContext({ viewport: { width: +w, height: +h } })).newPage()
page.on('pageerror', (e) => console.log('pageerror', String(e)))
await page.goto(`http://127.0.0.1:3300/pf-components/preview/showpiece-3/index.html?${query}`)
await page.waitForTimeout(500)
await page.evaluate((k) => { const sp = document.querySelector('#sp'), st = document.querySelector('#stage'); window.scrollTo(0, sp.offsetTop + window.__sp.pOfStop(k) * (sp.offsetHeight - st.offsetHeight)) }, +stop)
await page.waitForTimeout(4000)
for (let i = 0; i <= 20; i++) { await page.mouse.move(+w * (0.25 + 0.6 * i / 20), +h * (0.86 - 0.12 * i / 20) + Math.sin(i) * 10); await page.waitForTimeout(90) }
await page.screenshot({ path: `${dir}${out}-a.png` })
await page.waitForTimeout(1200)
await page.screenshot({ path: `${dir}${out}-b.png` })
console.log(JSON.stringify(await page.evaluate(() => ({ ms: +window.__sp.stats.ms.toFixed(1), s: window.__sp.s }))))
await browser.close()
