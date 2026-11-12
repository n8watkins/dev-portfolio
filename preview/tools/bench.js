// Frame-time bench for a WebGL feel test: loads it with ?bench=1 (the page
// draws 24 frames, reading one pixel back after each so the time is real, and reports median and p95),
// at desktop and phone sizes, with the CPU slowed 4x through DevTools.
// Usage: node preview/tools/bench.js <file.html> [gpu]
//   gpu: try the machine's GPU instead of software (SwiftShader) rendering.
const { chromium } = require('@playwright/test')
const path = require('path')

;(async () => {
  const file = process.argv[2]
  const gpu = process.argv[3] === 'gpu'
  const args = gpu
    ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  const browser = await chromium.launch({ args })
  for (const [name, w, h, dpr, extra] of [
    ['desktop 1440x900 @2', 1440, 900, 2, ''],
    ['desktop 1440x900 @1', 1440, 900, 1, ''],
    ['phone 390x844 @1.5', 390, 844, 1.5, ''],
    ['phone 390x844 @1', 390, 844, 1, ''],
  ]) {
    for (const rate of [1, 4]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })
      const page = await ctx.newPage()
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate', { rate })
      await page.goto('file://' + path.resolve(file) + '?bench=1' + extra, { timeout: 240000 })
      await page.waitForFunction(() => window.__bench, null, { timeout: 180000 })
      const b = await page.evaluate(() => window.__bench)
      console.log(`${name} · cpu ${rate}x slower · median ${b.median}ms · p95 ${b.p95}ms · ${b.pixels} px · ${b.renderer}`)
      await ctx.close()
    }
  }
  await browser.close()
})()
