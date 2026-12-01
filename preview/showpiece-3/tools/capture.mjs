// Proof it runs: node capture.mjs <desktop|phone> [query]
// Drives the live prototype the way a visitor would (wheel and mouse on desktop, touch drags on the phone)
// and takes frames while it is running. Nothing is frozen or stepped: time is the page's own clock.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [mode = 'desktop', query = 'q=1'] = process.argv.slice(2)
const phone = mode === 'phone'
const [w, h] = phone ? [390, 844] : [1440, 900]
const dir = new URL('../frames/', import.meta.url).pathname
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone })
const page = await ctx.newPage()
const cdp = await ctx.newCDPSession(page)
page.on('pageerror', (e) => console.log('pageerror', String(e)))
page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()) })
await page.goto(`http://127.0.0.1:3300/pf-components/preview/showpiece-3/index.html?${query}`)
await page.waitForTimeout(500)
const t0 = Date.now()
const log = []
let n = 0
const info = () => page.evaluate(() => ({ ms: +window.__sp.stats.ms.toFixed(1), q: window.__sp.stats.quality, size: window.__sp.stats.w + 'x' + window.__sp.stats.h, s: +window.__sp.s.toFixed(3), frames: window.__sp.stats.n, scrollY: Math.round(scrollY) }))
async function snap(label) {
  n++
  const file = `${mode}-${String(n).padStart(2, '0')}.png`
  await page.screenshot({ path: dir + file })
  const i = { file, label, at: ((Date.now() - t0) / 1000).toFixed(1) + 's', ...(await info()) }
  log.push(i); console.log(JSON.stringify(i))
}
const target = (k) => page.evaluate((k) => { const sp = document.querySelector('#sp'), st = document.querySelector('#stage'); return sp.offsetTop + (k === 0 ? 0.004 : window.__sp.pOfStop(k)) * (sp.offsetHeight - st.offsetHeight) }, k)
// scroll the way the device does: wheel ticks on desktop, finger drags on the phone
async function scrollTo(y, midLabel) {
  let cur = await page.evaluate(() => scrollY), half = false
  const start = cur
  while (Math.abs(y - cur) > 4) {
    const step = Math.sign(y - cur) * Math.min(Math.abs(y - cur), phone ? 170 : 120)
    if (phone) {
      const x = 200 + Math.random() * 60, y0 = step > 0 ? 640 : 300
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] })
      for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + i * 3, y: y0 - (step * i) / 6 }] }); await page.waitForTimeout(30) }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } else await page.mouse.wheel(0, step)
    let next = cur
    for (let i = 0; i < 30 && next === cur; i++) { await page.waitForTimeout(phone ? 120 : 90); next = await page.evaluate(() => scrollY) }
    if (next === cur) { console.log('scroll stuck at', cur); break }
    cur = next
    if (midLabel && !half && Math.abs(cur - start) > Math.abs(y - start) * 0.55) { half = true; await page.waitForTimeout(150); await snap(midLabel) }
  }
}
// stir the water: the mouse on desktop; on the phone a short sideways finger drag (which does not scroll)
async function stir(x0, y0, x1, y1) {
  if (phone) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] })
  for (let i = 0; i <= 16; i++) {
    const x = x0 + ((x1 - x0) * i) / 16, y = y0 + ((y1 - y0) * i) / 16 + Math.sin(i * 0.8) * 8
    if (phone) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    else await page.mouse.move(x, y)
    await page.waitForTimeout(110)
  }
  if (phone) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

await scrollTo(await target(0))
await page.waitForTimeout(3500); await snap('opening shot, just arrived')
await scrollTo(await target(1), 'walking in to Wren')
await page.waitForTimeout(4500); await snap('Wren, at rest')
if (phone) { await stir(60, 520, 330, 470); await stir(330, 470, 90, 430) } else { await stir(380, 800, 1250, 720); await stir(1250, 720, 620, 690) }
await page.waitForTimeout(900); await snap('Wren, after stirring the water')
await scrollTo(await target(2), 'walking from Wren to NetTrailers')
await page.waitForTimeout(4500); await snap('NetTrailers, at rest')
if (phone) await stir(300, 500, 80, 440); else await stir(1100, 820, 200, 700)
await page.waitForTimeout(700); await snap('NetTrailers, after stirring the water')
await scrollTo(await target(3), 'walking from NetTrailers to Portfolio Rank')
await page.waitForTimeout(4500); await snap('Portfolio Rank, at rest')
await page.waitForTimeout(2500); await snap('Portfolio Rank, 2.5 s later')
writeFileSync(`${dir}${mode}-log.json`, JSON.stringify(log, null, 1))
await browser.close()
