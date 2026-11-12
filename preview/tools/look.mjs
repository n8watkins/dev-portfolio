// Stage 1 "look": screenshots of the projects section as it is today.
// Usage: node preview/tools/look.mjs
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const out = new URL('../look/', import.meta.url).pathname
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
for (const [name, w, h] of [
  ['desktop', 1440, 900],
  ['phone', 390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto('http://localhost:3302/', { waitUntil: 'networkidle' })
  // Scroll through so in-view animations and lazy clips settle.
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < total; y += h) {
    await page.evaluate((v) => window.scrollTo(0, v), y)
    await page.waitForTimeout(350)
  }
  const info = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('article[aria-label]')].map((a) => {
      const r = a.getBoundingClientRect()
      return { label: a.getAttribute('aria-label'), top: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width) }
    })
    const sec = document.querySelector('#projects')
    const r = sec?.getBoundingClientRect()
    return { total: document.documentElement.scrollHeight, cards, section: r ? { top: Math.round(r.top + scrollY), h: Math.round(r.height) } : null }
  })
  console.log(name, JSON.stringify(info))
  for (const c of info.cards.slice(0, 3)) {
    await page.evaluate((v) => window.scrollTo(0, v), c.top - 60)
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${out}${name}-${c.label.replace(/\s+/g, '-').toLowerCase()}.png` })
  }
  if (info.cards[0]) {
    await page.evaluate((v) => window.scrollTo(0, v), info.cards[0].top - 420)
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${out}${name}-section-top.png` })
  }
  await ctx.close()
}
await browser.close()
