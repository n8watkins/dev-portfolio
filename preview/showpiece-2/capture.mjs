// Captures the prototype running live (real time, no stepped clock) in headless Chromium.
// Usage: node capture.mjs <desktop|phone> <auto|play|still> [seconds between frames] [frames]
import { chromium } from 'playwright'

const [size = 'desktop', mode = 'auto', gapArg = '4', countArg = '8'] = process.argv.slice(2)
const out = new URL('./frames/', import.meta.url).pathname
const phone = size === 'phone'
const viewport = phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }
const url = 'http://localhost:3300/pf-components/preview/showpiece-2/index.html' + (mode === 'still' ? '?still=1' : phone ? '?touch=1' : '')

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.type(), m.text()) })
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)))
await page.goto(url, { waitUntil: 'load' })
const shot = async (name) => {
  await page.screenshot({ path: `${out}${size}-${mode}-${name}.png` })
  const s = await page.evaluate(() => window.__lw && !window.__lw.still ? { ms: +window.__lw.frameMs.toFixed(1), ...window.__lw.state } : null)
  console.log(name, JSON.stringify(s))
}
try {
  if (mode === 'still') {
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${out}${size}-still.png`, fullPage: true })
  } else if (mode === 'auto') {
    const gap = +gapArg * 1000
    for (let i = 0; i < +countArg; i++) { await page.waitForTimeout(gap); await shot(String(i).padStart(2, '0')) }
  } else if (mode === 'play') {
    // Take the controls: walk, jump for the high cells, stomp, then use a tab.
    await page.waitForTimeout(1500)
    if (phone) {
      const hold = async (sel, ms) => { const b = await page.locator(sel).boundingBox(); const cdp = await ctx.newCDPSession(page); const pt = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await page.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
      await hold('.lw-pad [data-k=right]', 1600); await shot('00')
      await hold('.lw-pad [data-k=jump]', 250); await page.waitForTimeout(150); await shot('01')
      await hold('.lw-pad [data-k=right]', 2500); await shot('02')
      // swipe up over the canvas: the page must scroll
      const cdp = await ctx.newCDPSession(page)
      const drag = async (from, to) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: from }] })
        for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: from + (to - from) * i / 10 }] }); await page.waitForTimeout(16) }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500) }
      await drag(420, 170); console.log('scrollY after a finger drag up the canvas', await page.evaluate(() => scrollY)); await shot('03')
      await drag(300, 560); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300)
      await page.locator('.lw-tabs button').nth(2).tap(); await page.waitForTimeout(1200); await shot('04')
      await page.waitForTimeout(3500); await shot('05')
      await page.waitForTimeout(3000); await shot('06')
      await page.touchscreen.tap(60, 330); await page.waitForTimeout(1500); await shot('07')
    } else {
      await page.mouse.click(720, 560); await page.waitForTimeout(200)
      await page.keyboard.down('ArrowRight'); await page.waitForTimeout(900); await shot('00')
      await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); await shot('01')
      await page.waitForTimeout(1500); await shot('02')
      await page.keyboard.down('Space'); await page.waitForTimeout(350); await page.keyboard.up('Space'); await page.waitForTimeout(500); await shot('03')
      await page.keyboard.up('ArrowRight')
      await page.mouse.wheel(0, 300); await page.waitForTimeout(400); console.log('scrollY after wheel on canvas', await page.evaluate(() => scrollY)); await page.mouse.wheel(0, -300); await page.waitForTimeout(400)
      await page.keyboard.press('2'); await page.waitForTimeout(1300); await shot('04')
      await page.waitForTimeout(3000); await shot('05')
      await page.locator('.lw-tabs button').nth(2).click(); await page.waitForTimeout(4500); await shot('06')
      await page.waitForTimeout(3000); await shot('07')
    }
  }
} catch (e) { console.log('ERR', String(e).slice(0, 600)) }
await browser.close()
