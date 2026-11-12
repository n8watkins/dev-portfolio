// Real per-frame cost of the living grid: runs it live for 10s with ?sync=1,
// which reads one pixel back after every frame so the draw time is real.
const { chromium } = require('@playwright/test')
;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  for (const [name, o] of [['desktop 1440x900', { viewport: { width: 1440, height: 900 } }], ['phone 390x844', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const page = await browser.newPage(o)
    await page.goto('http://localhost:3300/pf-flow/preview/feel/living-grid.html?sync=1')
    await page.mouse.move(700, 400); await page.mouse.move(720, 420)
    await page.waitForTimeout(10000)
    console.log(name, JSON.stringify(await page.evaluate(() => window.__stats())))
    await page.close()
  }
  await browser.close()
})()
