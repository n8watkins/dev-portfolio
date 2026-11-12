// Capture the living-grid prototype RUNNING LIVE in headless Chromium: real
// wall-clock time, a scripted pointer (desktop) or scripted touches (phone),
// real scrolling. Nothing is frozen or stepped. Frames land in feel/frames/.
// Usage: node preview/tools/live.js <desktop|phone|still> [url]
const { chromium } = require('@playwright/test')
const path = require('path')
const mode = process.argv[2] || 'desktop'
const url = process.argv[3] || 'http://localhost:3300/pf-flow/preview/feel/living-grid.html'
const out = path.join(__dirname, '..', 'feel', 'frames')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const phone = mode === 'phone'
  const ctx = await browser.newContext(
    phone
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: mode === 'still' ? 'reduce' : 'no-preference' }
  )
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()))
  page.on('pageerror', (e) => console.log('page error:', e.message))
  const cdp = await ctx.newCDPSession(page)
  await page.goto(url)
  const t0 = Date.now()
  let n = 0
  const at = async (sec) => { const wait = t0 + sec * 1000 - Date.now(); if (wait > 0) await sleep(wait) }
  const shot = async (label) => {
    const t = ((Date.now() - t0) / 1000).toFixed(1)
    const file = path.join(out, `live-${mode}-${String(++n).padStart(2, '0')}.png`)
    await page.screenshot({ path: file })
    console.log(`${file}  t=${t}s  ${label}  [${await page.evaluate(() => window.__forms())}]`)
  }
  // A pointer path: from the current spot to (x, y) over `sec` seconds, 30 moves a second.
  let mx = 700, my = 300
  const glide = async (x, y, sec) => {
    const steps = Math.max(1, Math.round(sec * 30))
    for (let i = 1; i <= steps; i++) { await page.mouse.move(mx + ((x - mx) * i) / steps, my + ((y - my) * i) / steps); await sleep(1000 / 30) }
    mx = x; my = y
  }
  const wheel = async (dy, sec) => { const steps = Math.round(sec * 30); for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await sleep(1000 / 30) } }
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const drag = async (x0, y0, x1, y1, sec) => {
    await touch('touchStart', x0, y0)
    const steps = Math.round(sec * 30)
    for (let i = 1; i <= steps; i++) { await touch('touchMove', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps); await sleep(1000 / 30) }
  }
  // A real thumb scroll: short upward drags with the finger down, then settle on the exact spot.
  const swipe = async (dy) => {
    const target = (await page.evaluate(() => scrollY)) - dy
    let left = -dy
    while (left > 40) {
      const d = Math.min(left, 460)
      await touch('touchStart', 200, 700)
      for (let i = 1; i <= 14; i++) { await touch('touchMove', 200, 700 - (d * i) / 14); await sleep(16) }
      await touch('touchEnd')
      await sleep(260)
      left = target - (await page.evaluate(() => scrollY))
    }
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'smooth' }), target)
  }
  const scrollToSign = (name) => page.evaluate((nm) => { const el = document.querySelector(`[data-sign="${nm}"]`); return Math.round(el.getBoundingClientRect().top + scrollY - innerHeight * 0.18) }, name)

  if (mode === 'still') {
    await sleep(1500)
    await page.screenshot({ path: path.join(out, 'live-still-01.png') })
    await page.evaluate(() => scrollTo(0, document.querySelector('[data-sign="wren"]').getBoundingClientRect().top + scrollY - 150))
    await sleep(800)
    await page.screenshot({ path: path.join(out, 'live-still-02.png') })
  } else if (!phone) {
    await at(1.5); await shot('no pointer: blocks travelling in, record starting')
    await at(4.5); await shot('no pointer: record built')
    await glide(1255, 230, 1.2); await glide(1300, 300, 1.3)
    await at(7.5); await shot('pointer on open grid, top right')
    await glide(900, 740, 1.0); await glide(960, 760, 1.0)
    await at(10); await shot('pointer over the record: blocks peel off')
    await page.evaluate(() => document.dispatchEvent(new Event('mouseleave')))
    // From here on the waits are counted from each arrival, so a slow machine cannot shift a shot early.
    let y = await scrollToSign('wren')
    await wheel(y, 1.4)
    await sleep(1200); await shot('Wren: 1.2s after arriving')
    await sleep(2300); await shot('Wren sign: 3.5s after arriving')
    await wheel((await scrollToSign('play')) - y, 1.2); y = await scrollToSign('play')
    await sleep(1200); await shot('NetTrailers: 1.2s after arriving')
    await sleep(2300); await shot('NetTrailers sign: 3.5s after arriving')
    await glide(1150, 420, 0.8)
    await sleep(1500); await shot('pointer beside the NetTrailers sign')
    await page.evaluate(() => document.dispatchEvent(new Event('mouseleave')))
    await wheel((await scrollToSign('rank')) - y, 1.2); y = await scrollToSign('rank')
    await sleep(3500); await shot('Portfolio Rank sign: 3.5s after arriving')
    await wheel((await scrollToSign('dino')) - y, 1.2); y = await scrollToSign('dino')
    await sleep(3500); await shot('dino sign: 3.5s after arriving')
    await wheel((await scrollToSign('mail')) - y, 1.2); y = await scrollToSign('mail')
    await sleep(3500); await shot('mail sign: 3.5s after arriving')
    await wheel(-y, 1.5)
    await sleep(4000); await shot('back at the top: record rebuilt, 4s after arriving')
  } else {
    await at(1.5); await shot('no touch: blocks travelling in')
    await at(4.5); await shot('no touch: record built')
    await drag(310, 420, 90, 640, 1.6)
    await at(7); await shot('finger held after a drag (still down)')
    await touch('touchEnd')
    await at(9.2); await shot('2s after lifting the finger')
    let y = await scrollToSign('wren')
    await swipe(-y)
    await at(13); await shot('swiped to Wren')
    await at(15.5); await shot('Wren sign')
    await swipe(-((await scrollToSign('play')) - y)); y = await scrollToSign('play')
    await at(19); await shot('NetTrailers sign')
    await swipe(-((await scrollToSign('rank')) - y)); y = await scrollToSign('rank')
    await at(23); await shot('Portfolio Rank sign')
    await swipe(-((await scrollToSign('dino')) - y)); y = await scrollToSign('dino')
    await at(27.5); await shot('dino sign')
    await swipe(-((await scrollToSign('mail')) - y)); y = await scrollToSign('mail')
    await at(32); await shot('mail sign')
  }
  if (mode !== 'still') console.log('stats', JSON.stringify(await page.evaluate(() => ({ ...window.__stats(), scrollY }))))
  await browser.close()
})()
