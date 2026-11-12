// Screenshot a local mock.
// Board:  node preview/tools/shot.js board <file.html> <out.png>
// Frames: node preview/tools/shot.js frames <file.html> <outPrefix> <w> <h> <query1> <query2> ...
//         (each query is appended to the file URL; the page reads it to pick a moment)
const { chromium } = require('@playwright/test')
const path = require('path')

;(async () => {
  const [mode, file, out, ...rest] = process.argv.slice(2)
  const url = 'file://' + path.resolve(file)
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  if (mode === 'board') {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
    page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()))
    page.on('pageerror', (e) => console.log('page error:', e.message))
    await page.goto(url)
    await page.waitForTimeout(1200)
    await page.screenshot({ path: out, fullPage: true })
  } else {
    const [w, h, ...queries] = rest
    const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
    page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()))
    page.on('pageerror', (e) => console.log('page error:', e.message))
    let i = 0
    for (const q of queries) {
      await page.goto(url + '?' + q)
      await page.waitForTimeout(900)
      await page.screenshot({ path: `${out}-${++i}.png` })
    }
  }
  await browser.close()
})()
