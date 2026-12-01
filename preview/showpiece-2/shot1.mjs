// One-off captures: node shot1.mjs <name> <query> <width> <height> <waitMs> [fullPage]
import { chromium } from 'playwright'
const [name, query, w, h, wait, full] = process.argv.slice(2)
const browser = await chromium.launch()
const phone = +w < 700
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, reducedMotion: query.includes('rm') ? 'reduce' : 'no-preference' })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)))
await page.goto('http://localhost:3300/pf-components/preview/showpiece-2/index.html' + (query === 'rm' ? '' : query), { waitUntil: 'load' })
await page.waitForTimeout(+wait)
await page.screenshot({ path: new URL('./frames/' + name + '.png', import.meta.url).pathname, fullPage: !!full })
console.log(name, JSON.stringify(await page.evaluate(() => window.__lw && !window.__lw.still ? { ms: +window.__lw.frameMs.toFixed(1), ...window.__lw.state } : window.__lw)).slice(0, 230))
await browser.close()
