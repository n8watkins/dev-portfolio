// Captures the prototype running live in headless Chromium. Usage: node cap.mjs <desktop|phone> [query] [tag]
import { chromium } from 'playwright'
const [,, which = 'desktop', query = '', tag = ''] = process.argv
const size = which === 'phone' ? { width: 390, height: 844 } : which === 'still' ? { width: 1000, height: 800 } : { width: 1440, height: 900 }
const out = new URL('./frames/', import.meta.url).pathname
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: which === 'phone', isMobile: which === 'phone', reducedMotion: query.includes('still') ? 'reduce' : 'no-preference' })
const page = await ctx.newPage()
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.text().slice(0, 600)) })
page.on('pageerror', e => console.log('[pageerror]', e.message))
await page.goto('http://127.0.0.1:3300/pf-components/preview/showpiece-1/index.html' + (query ? '?' + query : ''))
await page.evaluate(() => document.querySelector('#projects').scrollIntoView())
const shot = async (n) => { await page.screenshot({ path: `${out}${which}${tag}-${n}.png` }); const s = await page.evaluate(() => window.__sp ? { f: __sp.stats.frames, ema: Math.round(__sp.stats.ema), max: Math.round(__sp.stats.max), loaded: __sp.st.loaded, src: __sp.st.src, k: +__sp.st.k.toFixed(2), score: __sp.game.S.score, vt: [...document.querySelectorAll('video')].map(v => +v.currentTime.toFixed(1)) } : null); console.log(n, JSON.stringify(s)) }
const steps = (process.env.STEPS || 'w3000,s,w2500,s,w2500,s').split(',')
let n = 1
for (const st of steps) {
  if (st[0] === 'w') await page.waitForTimeout(+st.slice(1))
  else if (st === 's') await shot(String(n++).padStart(2, '0'))
  else if (st[0] === 'c') await page.click(`.cart[data-i="${st[1]}"]`)
  else if (st === 'e') await page.click('#eject')
  else if (st === 'p') { const b = await page.locator('#stage').boundingBox(); await page.screenshot({ path: new URL('./still.jpg', import.meta.url).pathname, type: 'jpeg', quality: 86, clip: { x: b.x, y: b.y, width: b.width, height: b.height } }) }
  else if (st[0] === 't') { const [x, y] = st.slice(1).split('x').map(Number); which === 'phone' ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y) }
  else if (st[0] === 'd') { const [x, y, dx] = st.slice(1).split('x').map(Number); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y, { steps: 4 }); await page.mouse.move(x + dx, y, { steps: 4 }); await page.waitForTimeout(600); await shot(String(n++).padStart(2, '0')); await page.mouse.up() }
  else if (st[0] === 'v' || st[0] === 'h') { // a real touch swipe over the canvas: v = vertical (must scroll the page), h = horizontal (turns the machine)
    const cdp = await ctx.newCDPSession(page); const b = await page.locator('#deck').boundingBox(); const x0 = b.x + b.width / 2, y0 = b.y + b.height * .6
    const before = await page.evaluate(() => scrollY)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] })
    for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [st[0] === 'v' ? { x: x0, y: y0 - k * 25 } : { x: x0 - k * 14, y: y0 }] }); await page.waitForTimeout(40) }
    if (st[0] === 'h') { await page.waitForTimeout(700); await shot(String(n++).padStart(2, '0')) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForTimeout(500)
    console.log(st[0] === 'v' ? 'vertical swipe' : 'horizontal swipe', 'scrollY', before, '->', await page.evaluate(() => scrollY), 'yaw', await page.evaluate(() => +__sp.st.yawT.toFixed(2)))
  }
  else if (st[0] === 'k' || st === 'j') { const [x, y] = await page.evaluate(i => __sp.at(i), st === 'j' ? -1 : +st[1]); console.log(st, 'at', Math.round(x), Math.round(y)); which === 'phone' ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y) }
  else if (st[0] === 'y') await page.evaluate(v => window.scrollBy(0, v), +st.slice(1))
}
await browser.close()
