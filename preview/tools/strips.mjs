// Stage 1 feel tests: five frames over time from each standalone sketch, laid out as one image.
// Usage: node preview/tools/strips.mjs [name ...]
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'

const root = new URL('../feel/', import.meta.url).pathname
mkdirSync(`${root}frames`, { recursive: true })
const FEEL = {
  'wren-voice': {
    title: 'Feel test 1: Wren, in its own voice',
    what: 'Real clip. The readout names who is speaking; the summary arrives in the first 1.6 s; the bird tilts at the question.',
    labels: ['0.9 s: just reached. The summary is arriving', '3.3 s: the question is sent, the bird tilts', '4.5 s: Wren writes; the readout counts words', '5.8 s: the answer is done, the tail flicks', '10 s: reading. Nothing moves but the clip'],
  },
  'nettrailers-mood': {
    title: 'Feel test 2: NetTrailers, a mood becomes a row',
    what: 'Stand-in stills of the live app on the proposed storyboard timing. Judge the line under the picture.',
    labels: ['0.6 s: the mood box, empty', '2.4 s: the mood types, in the clip and in the line', '4.4 s: sent. The row side waits', '5.9 s: the row is named, titles follow', '9.5 s: rest. The camera drifts down the picks'],
  },
  'portfoliorank-ladder': {
    title: 'Feel test 3: PortfolioRank, the ladder it moves',
    what: 'Real clip, four votes. Each pick lifts its row on a spring.',
    labels: ['0.8 s: before the first vote, all at 1200', '1.5 s: 100 ms after the pick: the row is on its way up', '1.62 s: overshoot, past its slot', '2.4 s: settled at the top, +16', '4.9 s: after three votes'],
  },
  'lamp-grid': {
    title: 'Feel test 4: lamps on the grid',
    what: 'Real clips. The card in focus wakes and lights the grid cells around it; the others sleep.',
    viewport: [1440, 900],
    page: true,
    labels: ['Wren in focus, welcome screen', 'Wren in focus, the answer', 'Between two cards: Wren falls asleep, NetTrailers wakes', 'NetTrailers in focus: a dark clip, so mostly its accent', 'PortfolioRank in focus'],
  },
}
const want = process.argv.slice(2)
const names = want.length ? want : Object.keys(FEEL)
const browser = await chromium.launch()
for (const name of names) {
  const f = FEEL[name]
  const [w, h] = f.viewport ?? [1200, 900]
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`file://${root}${name}.html?shot=1`)
  await page.waitForFunction(() => window.feel)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(800)
  const times = await page.evaluate(() => window.feel.times)
  const shots = []
  for (let i = 0; i < times.length; i++) {
    await page.evaluate((t) => window.feel.seek(t), times[i])
    const path = `${root}frames/${name}-${i + 1}.png`
    if (f.page) await page.screenshot({ path })
    else {
      const box = await page.locator('#stage').boundingBox()
      await page.screenshot({ path, clip: { x: Math.max(0, box.x - 20), y: Math.max(0, box.y - 56), width: box.width + 40, height: box.height + 76 } })
    }
    shots.push(`frames/${name}-${i + 1}.png`)
  }
  if (name === 'lamp-grid') console.log(name, 'hud:', await page.locator('#hud').textContent())
  if (errors.length) console.log(name, 'errors:', errors)
  await ctx.close()
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${f.title}</title><style>
@font-face { font-family: 'Inter'; src: url('../../app/fonts/inter-latin-wght-normal.woff2') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { width: 1600px; background: #0a101f; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; padding: 30px; }
h1 { font-size: 26px; letter-spacing: -.02em; } .what { margin-top: 6px; font-size: 15px; color: #9cadc5; }
.grid { margin-top: 20px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
figure { border: 1px solid rgba(255,255,255,.14); border-radius: 10px; overflow: hidden; background: #0f172a; }
figure img { display: block; width: 100%; }
figcaption { padding: 8px 12px; font: 600 12px/1.4 ui-monospace, Menlo, monospace; color: #e2e8f0; border-top: 1px solid rgba(255,255,255,.1); display: flex; gap: 8px; }
figcaption b { color: #0f172a; background: #38bdf8; border-radius: 5px; padding: 0 6px; }
.end { border: 1px dashed rgba(56,189,248,.35); border-radius: 10px; padding: 16px; font: 13px/1.6 ui-monospace, Menlo, monospace; color: #7f8ea8; }
</style></head><body><h1>${f.title}</h1><p class="what">${f.what}</p><div class="grid">${shots
    .map((s, i) => `<figure><img src="${s}"><figcaption><b>${i + 1}</b>${f.labels[i]}</figcaption></figure>`)
    .join('')}<div class="end">Five frames over time from preview/feel/${name}.html, a throwaway standalone sketch. Open the file in a browser to see it move. It never becomes site code.</div></div></body></html>`
  writeFileSync(`${root}${name}-strip.html`, html)
  const c2 = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
  const p2 = await c2.newPage()
  await p2.goto(`file://${root}${name}-strip.html`)
  await p2.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await p2.screenshot({ path: `${root}${name}-strip.png`, fullPage: true })
  await c2.close()
  console.log(name, 'ok')
}
await browser.close()
