// Stage 1, bold option: frames, strips, timings and the board for preview/feel/bold-switched-on.html.
// Usage: node preview/tools/bold.mjs [shots] [bench] [board]   (no argument runs all three)
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'

const feelDir = new URL('../feel/', import.meta.url).pathname
const conceptDir = new URL('../concepts/', import.meta.url).pathname
const F = `${feelDir}frames/`
mkdirSync(F, { recursive: true })
const url = `file://${feelDir}bold-switched-on.html`
const want = process.argv.slice(2)
const doing = (k) => !want.length || want.includes(k)
const KEYS = ['wren', 'nt', 'pr']
const NAMES = { wren: 'Wren: written in bursts', nt: 'NetTrailers: dealt as a row', pr: 'PortfolioRank: two bars race' }
const TIMES = [0.25, 0.6, 1.0, 1.45, 9]
const TLABEL = ['0.25 s', '0.6 s', '1.0 s', '1.45 s', 'rest (the clip plays)']
const SIZES = { d: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, p: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const meta = existsSync(`${F}bold-meta.json`) ? JSON.parse(readFileSync(`${F}bold-meta.json`, 'utf8')) : {}

async function open(size, query, extra = {}) {
  const ctx = await browser.newContext({ ...SIZES[size], ...extra })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)) })
  await page.goto(`${url}?${query}`)
  await page.waitForFunction(() => window.feel)
  await page.evaluate(() => window.feel.ready)
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  return { ctx, page }
}

if (doing('shots')) {
  for (const size of ['d', 'p']) {
    const { ctx, page } = await open(size, 'shot=1')
    meta.renderer = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown' })
    for (const key of KEYS) for (let i = 0; i < TIMES.length; i++) {
      const clip = await page.evaluate(([k, t]) => window.feel.at(k, t), [key, TIMES[i]])
      await page.screenshot({ path: `${F}bold-${size}-${key}-${i + 1}.png`, clip })
    }
    meta[`heights-${size}`] = await page.evaluate(() => window.feel.restAll())
    const full = await page.evaluate(() => Math.ceil(document.querySelector('.cards').getBoundingClientRect().bottom + scrollY + 70))
    await page.screenshot({ path: `${F}bold-${size}-rest.png`, fullPage: true, clip: { x: 0, y: 0, width: SIZES[size].viewport.width, height: full } })
    await ctx.close()
    // Reduced motion: the page as a visitor with that setting gets it, nothing forced.
    const r = await open(size, '', { reducedMotion: 'reduce' })
    await r.page.evaluate(() => { const c = document.querySelector('.wrap'); scrollTo(0, c.getBoundingClientRect().top + scrollY - (innerHeight - c.offsetHeight) / 2) })
    await r.page.waitForTimeout(1500)
    await r.page.screenshot({ path: `${F}bold-${size}-reduced.png` })
    await r.ctx.close()
    // No WebGL: what is left.
    const n = await open(size, 'shot=1')
    await n.page.evaluate(() => { window.feel.noGl(); const c = document.querySelectorAll('.wrap')[1]; scrollTo(0, c.getBoundingClientRect().top + scrollY - (innerHeight - c.offsetHeight) / 2) })
    await n.page.waitForTimeout(500)
    await n.page.screenshot({ path: `${F}bold-${size}-nogl.png` })
    await n.ctx.close()
  }
  console.log('shots ok', JSON.stringify(meta))
}

if (doing('bench')) {
  meta.bench = {}
  for (const size of ['d', 'p']) for (const rate of [1, 4]) {
    const { ctx, page } = await open(size, 'bench=1')
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    const paced = await page.evaluate(() => window.feel.bench(false))
    const synced = await page.evaluate(() => window.feel.bench(true))
    meta.bench[`${size}-cpu${rate}x`] = { paced, synced }
    console.log(size, `cpu ${rate}x`, JSON.stringify({ paced, synced }))
    await ctx.close()
  }
}
writeFileSync(`${F}bold-meta.json`, JSON.stringify(meta, null, 2))

const FONT = `@font-face { font-family: 'Inter'; src: url('../../app/fonts/inter-latin-wght-normal.woff2') format('woff2'); font-weight: 100 900; }`
async function render(file, html, out) {
  writeFileSync(file, html)
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`file://${file}`)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: out, fullPage: true })
  await ctx.close()
  console.log('wrote', out)
}

if (doing('board')) {
  const strip = (size, title, what, cols) => `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title><style>${FONT}
* { box-sizing: border-box; margin: 0; } body { width: 1600px; background: #0a101f; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; padding: 30px; }
h1 { font-size: 26px; letter-spacing: -.02em; } .what { margin-top: 6px; font-size: 15px; color: #9cadc5; max-width: 1200px; line-height: 1.5; }
h2 { font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .14em; text-transform: uppercase; color: #38bdf8; margin: 22px 0 10px; }
.row { display: grid; grid-template-columns: repeat(5, 1fr); gap: ${cols}px; }
figure { border: 1px solid rgba(255,255,255,.14); border-radius: 8px; overflow: hidden; background: #0f172a; } figure img { display: block; width: 100%; }
figcaption { padding: 6px 9px; font: 600 11px/1.3 ui-monospace, Menlo, monospace; border-top: 1px solid rgba(255,255,255,.1); }
</style></head><body><h1>${title}</h1><p class="what">${what}</p>${KEYS.map((k) => `<h2>${NAMES[k]}</h2><div class="row">${TIMES.map((_, i) => `<figure><img src="frames/bold-${size}-${k}-${i + 1}.png"><figcaption>${TLABEL[i]}</figcaption></figure>`).join('')}</div>`).join('')}</body></html>`
  await render(`${feelDir}bold-switched-on-strip.html`, strip('d', 'Feel test, bold: "Switched on" at 1440 wide', 'Real WebGL2 frames from preview/feel/bold-switched-on.html, held at five times. One canvas, one shader. Each row is one card as you reach it.', 12), `${feelDir}bold-switched-on-strip.png`)
  await render(`${feelDir}bold-switched-on-phone-strip.html`, strip('p', 'Feel test, bold: "Switched on" at 390 wide', 'The same shader on a phone-sized screen. With an 11px gutter the light outside the card is a thin band above and below, so the clip itself is the stage.', 12), `${feelDir}bold-switched-on-phone-strip.png`)
  await render(`${feelDir}bold-switched-on-reduced.html`, `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Bold, reduced motion</title><style>${FONT}
* { box-sizing: border-box; margin: 0; } body { width: 1600px; background: #0a101f; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; padding: 30px; }
h1 { font-size: 26px; letter-spacing: -.02em; } p { margin-top: 6px; font-size: 15px; color: #9cadc5; line-height: 1.5; }
.g { margin-top: 20px; display: grid; grid-template-columns: 1fr 268px 1fr 268px; gap: 16px; align-items: start; } figure { border: 1px solid rgba(255,255,255,.14); border-radius: 8px; overflow: hidden; } img { display: block; width: 100%; }
figcaption { padding: 6px 9px; font: 600 11px/1.3 ui-monospace, Menlo, monospace; border-top: 1px solid rgba(255,255,255,.1); }
</style></head><body><h1>Bold: the reduced-motion still, and the no-WebGL fallback</h1><p>Left pair: prefers-reduced-motion. Nothing performs; the shader draws its finished frame once and stops. Right pair: WebGL2 missing or the context lost. Posters, clips, copy and buttons, as the site is today.</p>
<div class="g"><figure><img src="frames/bold-d-reduced.png"><figcaption>reduced motion, 1440</figcaption></figure><figure><img src="frames/bold-p-reduced.png"><figcaption>reduced motion, 390</figcaption></figure><figure><img src="frames/bold-d-nogl.png"><figcaption>no WebGL, 1440</figcaption></figure><figure><img src="frames/bold-p-nogl.png"><figcaption>no WebGL, 390</figcaption></figure></div></body></html>`, `${feelDir}bold-switched-on-reduced.png`)

  const hd = meta['heights-d'] ?? [], hp = meta['heights-p'] ?? []
  const sum = (a) => a.reduce((x, y) => x + y, 0)
  const b = meta.bench ?? {}
  const worst = (k) => (b[k] ? Math.max(...KEYS.map((c) => b[k].synced[c].avg)) : '?')
  const fig = (n, label, img, note, style = '') => `<figure style="${style}"><figcaption><b>${n}</b><span>${label}</span></figcaption><div class="shot"><img src="${img}" alt=""></div><p>${note}</p></figure>`
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Bold: Switched on</title><style>${FONT.replace('../../app', '../../app')}
* { box-sizing: border-box; margin: 0; }
body { width: 1600px; background: #0a101f; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; padding: 36px 36px 40px; -webkit-font-smoothing: antialiased; }
header { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: end; padding-bottom: 22px; border-bottom: 1px solid rgba(255,255,255,.1); margin-bottom: 24px; }
.no { font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .18em; text-transform: uppercase; color: #38bdf8; }
h1 { font-size: 38px; line-height: 1.1; letter-spacing: -.025em; margin-top: 12px; color: #f8fafc; }
.pick { display: inline-block; margin-top: 12px; font: 700 12px/1.4 ui-monospace, Menlo, monospace; letter-spacing: .1em; color: #0f172a; background: #fbbf24; padding: 4px 9px; border-radius: 6px; }
.job { font-size: 17px; line-height: 1.55; color: #cbd5e1; } .job b { color: #38bdf8; font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .18em; text-transform: uppercase; display: block; margin-bottom: 8px; }
figure { min-width: 0; } figcaption { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .14em; text-transform: uppercase; }
figcaption b { width: 22px; height: 22px; border-radius: 6px; background: #38bdf8; color: #0f172a; display: grid; place-items: center; letter-spacing: 0; }
.shot { border: 1px solid rgba(255,255,255,.14); border-radius: 10px; overflow: hidden; background: #0f172a; } .shot img { display: block; width: 100%; }
figure p { margin-top: 8px; font-size: 13.5px; line-height: 1.5; color: #9cadc5; }
.lay { display: grid; grid-template-columns: 640px 1fr; gap: 26px; align-items: start; } .col { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.mid { display: grid; gap: 8px; } .mid .shot + .shot { margin-top: 0; }
.pair { display: grid; grid-template-columns: 236px 236px 1fr; gap: 20px; align-items: start; }
.notes { border: 1px solid rgba(251,191,36,.3); background: rgba(251,191,36,.05); border-radius: 12px; padding: 16px 18px; font-size: 13px; line-height: 1.5; color: #cbd5e1; }
.notes h4 { font: 600 11px/1 ui-monospace, Menlo, monospace; letter-spacing: .16em; text-transform: uppercase; color: #fbbf24; margin: 14px 0 8px; } .notes h4:first-child { margin-top: 0; }
.notes dl { display: grid; grid-template-columns: 52px 1fr; gap: 5px 10px; } .notes dt { font-weight: 700; color: #f1f5f9; } .notes .obj { color: #f8fafc; font-weight: 600; margin-bottom: 6px; }
table { border-collapse: collapse; width: 100%; font: 12px/1.4 ui-monospace, Menlo, monospace; } td, th { text-align: left; padding: 3px 8px 3px 0; border-bottom: 1px solid rgba(255,255,255,.08); } th { color: #94a3b8; font-weight: 600; }
footer { margin-top: 26px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,.1); font: 500 11.5px/1.5 ui-monospace, Menlo, monospace; color: #64748b; display: flex; justify-content: space-between; }
</style></head><body>
<header><div><p class="no">Section board 4 &middot; lane B, projects showcase</p><h1>Switched on</h1><span class="pick">BOLD (on top of board 1, "In its own voice")</span></div>
<p class="job"><b>What the visitor gets</b>The moment you reach a card, the page's own grid switches its clip on, in that product's manner: Wren's is written out in bursts, NetTrailers' is dealt as a row of posters, PortfolioRank's two sides race up as bars and the winner springs past the top. For under two seconds the effect is the thing you look at. Then the real clip takes over and the shader stops.</p></header>
<div class="lay">
  <div class="col">${fig(1, 'At rest, desktop', 'frames/../../feel/frames/bold-d-rest.png', `After all three have played. The grid keeps each poster's own light as a still image; nothing is running. Board 1's three shapes, tightened: the cards are ${sum(hd)}px tall in all (today 2,155; board 1 about 1,730).`)}</div>
  <div class="col">
    <figure><figcaption><b>2</b><span>Mid-interaction: each card about 0.6 s after you reach it</span></figcaption><div class="mid">${KEYS.map((k) => `<div class="shot"><img src="../feel/frames/bold-d-${k}-2.png" alt=""></div>`).join('')}</div><p>Real frames of the WebGL2 sketch, not a mock. Top: Wren's answer arrives in reading order, in bursts. Middle: NetTrailers' strip is dealt left to right in poster-wide groups. Bottom: PortfolioRank's left side (the pick) outruns the right. The tiles turn to face you as they light; the grid cells around the card pick up the poster's colours in the same order.</p></figure>
    <div class="pair">
      ${fig(3, 'Phone, at rest', '../feel/frames/bold-p-rest.png', `Compact cards: ${hp.join(', ')}px (today 617, 622, 670). ${sum(hp)}px in all against 1,909: ${Math.round((1 - sum(hp) / 1909) * 100)}% shorter.`)}
      <div class="col">${fig('3b', 'Phone, mid', '../feel/frames/bold-p-nt-2.png', 'On a phone the clip is the stage; the light outside is a thin band.')}${fig(4, 'Reduced motion', '../feel/frames/bold-p-reduced.png', 'No performance. The finished frame, drawn once.')}</div>
      <aside class="notes">
        <h4>The five tests</h4>
        <dl><dt>Swap</dt><dd>Pass. His lit grid, each product's own verb, each clip's own poster and light.</dd><dt>Job</dt><dd>You feel the verb before the clip has shown a frame: written, dealt, ranked.</dd><dt>Still</dt><dd>Pass. The rest frame and the reduced-motion frame are the same designed still.</dd><dt>Thumb</dt><dd>Pass. Reaching the card starts it; tapping the readout replays it.</dd><dt>Quiet</dt><dd>Relaxed on purpose for 1.6 s. It ends before the clip starts and is a fifth as strong under the copy.</dd></dl>
        <h4>The strongest objection</h4><p class="obj">"A loading animation with extra steps. And it delays my clip by two seconds."</p><p>It does delay the clip, by 1.6 s, once per card. In return the first thing a visitor sees on each card is that product's verb, not a random frame. It is the weakest on NetTrailers, where "dealt as posters" reads as a wipe. If he feels the delay, it should be cut to 1.0 s before it is cut altogether.</p>
        <h4>Frame time (headless Chromium draws WebGL in software: worst case)</h4>
        <table><tr><th>size</th><th>CPU</th><th>avg ms a frame, worst card, each frame forced to finish</th></tr>
        <tr><td>1440, dpr 1</td><td>1x</td><td>${worst('d-cpu1x')}</td></tr><tr><td>1440, dpr 1</td><td>4x slower</td><td>${worst('d-cpu4x')}</td></tr><tr><td>390, dpr 1.5</td><td>1x</td><td>${worst('p-cpu1x')}</td></tr><tr><td>390, dpr 1.5</td><td>4x slower</td><td>${worst('p-cpu4x')}</td></tr></table>
        <h4>Cost</h4><p>About 4 KB gzipped: one shader and about 150 lines of runtime. No new assets (the texture is the poster the card already loads). One WebGL2 context, held only while the section is on screen, drawing only for 2.4 s per card. Of the 60 KB and 300 KB allowed, it uses about 7% and nothing.</p>
      </aside>
    </div>
  </div>
</div>
<footer><span>portfolio.n8builds.dev level-up &middot; stage 1 concept board &middot; frames 2, 3b and 4 are the running sketch (preview/feel/bold-switched-on.html) &middot; NetTrailers uses a stand-in still</span><span>preview/concepts/s4-bold-switched-on.png</span></footer>
</body></html>`
  await render(`${conceptDir}s4-bold-switched-on.html`, html.replace('frames/../../feel/frames/', '../feel/frames/'), `${conceptDir}s4-bold-switched-on.png`)
}
await browser.close()
