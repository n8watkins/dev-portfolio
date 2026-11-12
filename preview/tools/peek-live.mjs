// Stage 1 "look": what the live products show today, to ground the storyboard proposals.
// Read only: it opens public pages as a guest. Usage: node preview/tools/peek-live.mjs <step>
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const out = new URL('../look/live/', import.meta.url).pathname
mkdirSync(out, { recursive: true })
const step = process.argv[2] ?? 'nt-home'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const describe = async () =>
  page.evaluate(() =>
    [...document.querySelectorAll('input, textarea, button, [role=button], a')]
      .filter((e) => e.getBoundingClientRect().width > 0)
      .slice(0, 70)
      .map((e) => `${e.tagName} ${(e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 60)}`)
  )
try {
  if (step === 'nt-home') {
    await page.goto('https://net-trailers.n8builds.dev/', { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(6000)
    await page.screenshot({ path: `${out}nt-home.png` })
    console.log((await describe()).join('\n'))
  }
  if (step === 'nt-mood') {
    await page.goto('https://net-trailers.n8builds.dev/', { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(5000)
    // Close a welcome dialog if one is open.
    for (const name of [/start exploring/i, /close/i]) {
      const b = page.getByRole('button', { name }).first()
      if (await b.isVisible().catch(() => false)) {
        await b.click().catch(() => {})
        await page.waitForTimeout(800)
        break
      }
    }
    await page.screenshot({ path: `${out}nt-mood-0.png` })
    const box = page.locator(process.argv[3] ?? 'input[type=text], input[type=search]').first()
    await box.click({ timeout: 8000 })
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${out}nt-mood-1.png` })
    await page.keyboard.type('a rainy Sunday heist with a twist', { delay: 40 })
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${out}nt-mood-2.png` })
    await page.keyboard.press('Enter')
    for (const [i, ms] of [[3, 3000], [4, 5000], [5, 7000]]) {
      await page.waitForTimeout(ms)
      await page.screenshot({ path: `${out}nt-mood-${i}.png` })
    }
    console.log(page.url())
    console.log((await describe()).join('\n'))
  }
  if (step === 'pr') {
    await page.goto('https://portfoliorank.n8builds.dev/', { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(5000)
    await page.screenshot({ path: `${out}pr-home.png` })
    console.log((await describe()).join('\n'))
  }
} catch (e) {
  console.log('ERR', String(e).slice(0, 400))
  await page.screenshot({ path: `${out}${step}-error.png` }).catch(() => {})
}
await browser.close()
