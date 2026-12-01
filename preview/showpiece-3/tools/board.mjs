import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 })).newPage()
await page.goto('http://127.0.0.1:3300/pf-components/preview/showpiece-3/board.html')
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800)
await page.screenshot({ path: new URL('../board.png', import.meta.url).pathname, fullPage: true })
await browser.close()
