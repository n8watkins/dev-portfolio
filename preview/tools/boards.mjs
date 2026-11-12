// Stage 1 concept boards: shoots the mock's frames, then lays each board out at 1600px wide.
// Usage: node preview/tools/boards.mjs [board-id ...]
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'

const root = new URL('../concepts/', import.meta.url).pathname
const frames = `${root}frames/`
mkdirSync(frames, { recursive: true })
const mock = `file://${root}src/mock.html`

const BOARDS = {
  's1-own-voice': {
    kind: 'section',
    no: 'Section board 1 of 3',
    title: 'In its own voice',
    pick: 'MY PICK (safe at its core, stretch in two gestures)',
    job: 'Each card takes its shape and one gesture from the product it shows, so a glance tells you which verb this is: Wren writes, NetTrailers screens, PortfolioRank ranks. One shared part, the readout under each clip, says what went in and what came out.',
    frames: {
      rest: { p: 'v=s1&st=rest', note: 'Three shapes: a conversation pane, a cinema strip from edge to edge, a face-off beside its ladder. Left, full, right. The three cards drop from 2,235px to about 1,810px (the section from 2,990px to about 2,570px).' },
      mid: { p: 'v=s1&st=mid&tap=.s1-nt .dots', card: 'nt', h: 800, note: 'The card in view plays from its first beat. The readout types the mood as the clip does. A tap on the readout replays it: no hover anywhere.' },
      phone: { p: 'v=s1&st=rest', crop: 1700, note: 'Same order of parts on every card: clip, readout, name, copy, buttons. The cost: each phone card is 100 to 190px taller than today.' },
      reduced: { p: 'v=s1&st=reduced', card: 'pr', h: 640, note: 'No motion: the payoff frame, the readout complete, the ladder after the vote, a play button.' },
    },
    tests: [
      ['Swap', 'Pass. The bird is Wren\'s own mark, the row name is what Gemini really answered, the ladder is the votes in the clip.'],
      ['Job', 'In five seconds: what you give this product and what it gives back.'],
      ['Still', 'Pass. Every frame here is a still.'],
      ['Thumb', 'Pass. Scroll starts it, tap replays it.'],
      ['Quiet', 'Pass with one rule: only the card nearest the middle of the screen moves.'],
    ],
    objection: '"Three layouts is a redesign, and three layouts to maintain."',
    answer: 'The parts and their order never change, only the arrangement. One component with three arrangements, one readout, one cue format. Colours, type, buttons and frames are today\'s.',
    cost: 'About 6 KB gzipped of code, no WebGL, no new assets. Risk: low. The readout needs cue times per clip (a few lines of data, taken from demo-kit\'s take log).',
  },
  's2-lamps': {
    kind: 'section',
    no: 'Section board 2 of 3',
    title: 'Lamps on the grid',
    pick: 'STRETCH LAYER (add to board 1, not instead of it)',
    job: 'The cards keep today\'s one shape. The difference is light: the clip you have reached wakes and throws its own colours onto the page grid around it, and the other two sleep. Wren\'s cream stops being a glare and becomes a lamp.',
    frames: {
      rest: { vw: 1440, p: 'v=s2&st=rest&focus=wren', note: 'Wren in focus: awake, its cream and ember on the grid cells. NetTrailers and PortfolioRank dimmed to 42% until you reach them.' },
      mid: { vw: 1440, p: 'v=s2&st=rest&focus=nt', card: 'nt', h: 900, pad: 110, note: 'Scrolled on: NetTrailers wakes and its posters colour the cells. Sampled from the playing clip, 32x18 pixels, ten times a second. (Board mock: brighter than the running sketch, see feel test 4.)' },
      phone: { p: 'v=s2&st=rest&focus=wren', crop: 1700, note: 'The honest weak spot: a phone has an 11px gutter, so the spill only shows in the gaps above and below a card.' },
      reduced: { vw: 1440, p: 'v=s2&st=reduced', card: 'pr', h: 900, pad: 110, note: 'No motion: every card awake at rest, cells tinted once in the project\'s accent. No sampling.' },
    },
    tests: [
      ['Swap', 'Pass. It is his lit grid, lit by his products.'],
      ['Job', 'You feel which product is "on", and the page reads as one lit surface, not three boxes.'],
      ['Still', 'Pass. A fixed tint per card.'],
      ['Thumb', 'Half. It works by scroll, but a phone barely shows it.'],
      ['Quiet', 'Risk. Coloured cells beside body copy must stay under about 20% strength.'],
    ],
    objection: '"It is still one template in three colours. That was my complaint."',
    answer: 'Correct, so on its own it fails the brief. It is here as a light layer for board 1. The feel test also showed its limit: only Wren\'s bright clip throws real light. The two dark products needed a floor of their accent colour to read as on.',
    cost: 'About 3 KB gzipped, canvas 2D, no WebGL. Needs lane A\'s grid (cell size and origin) to exist in this section. Risk: medium. Drawing video to a canvas costs a frame decode each sample.',
  },
  's3-one-wall': {
    kind: 'section',
    no: 'Section board 3 of 3',
    title: 'One wall',
    pick: 'NOT MY PICK (shown so the trade is visible)',
    job: 'All three in one look: a bento like the About section\'s, one large tile and two small. The three cards drop from 2,235px to about 1,140px (the section from 2,990px to about 1,900px). Tap a small tile and it takes the large slot.',
    frames: {
      rest: { p: 'v=s3&st=rest', note: 'Wren large, NetTrailers and PortfolioRank beside it. Every required part is still on every tile.' },
      mid: { p: 'v=s3&st=mid&big=nt&tap=.big .clip', card: 'nt', h: 900, pad: 300, note: 'Tapped: NetTrailers springs into the large slot and plays; Wren takes its place.' },
      phone: { p: 'v=s3&st=rest', crop: 1700, note: 'On a phone it is a plain stack again: nothing gained.' },
      reduced: { p: 'v=s3&st=reduced', card: 'wren', h: 900, pad: 300, note: 'No motion: the swap is a cut, clips rest on their payoff frames.' },
    },
    tests: [
      ['Swap', 'Weak. A bento of project tiles is on a thousand portfolios.'],
      ['Job', 'You see the range at once, but each product gets less room to show what it does.'],
      ['Still', 'Pass.'],
      ['Thumb', 'Fails on a phone: it collapses to today\'s stack.'],
      ['Quiet', 'Risk. Up to three clips on screen at once.'],
    ],
    objection: '"This is the part I most want to show off and you made two of them small."',
    answer: 'No good answer. It also undoes his 2026-11-08 decision (one big full-width card per project). Killed as the layout; kept on the board only for the height it saves.',
    cost: 'About 4 KB gzipped. Risk: low to build, high that it reads as a step down.',
  },
  'p1-wren': {
    kind: 'project',
    no: 'Project board 1 of 3 (for section board 1)',
    title: 'Wren: a conversation pane, and copy that arrives the way Wren writes',
    pick: 'Shape: column. Gesture: the summary streams in once. Its mark perches on the frame.',
    job: 'You feel "it answers as it writes" twice: in the clip, and in the card\'s own summary, which arrives word by word the first time you reach it.',
    frames: {
      rest: { p: 'v=s1&st=rest&only=wren', note: 'The clip in a 3:2 pane: 40% of today\'s cream area, edges falling to navy, resting a touch dimmer and warmer, a warm glow under it. The bird stands on the frame.' },
      mid: { p: 'v=s1&st=mid&only=wren', note: 'Awake: full brightness. The readout says who is speaking. The summary is mid-stream with Wren\'s ember caret; the bird tilts its head when the question is sent.' },
      phone: { p: 'v=s1&st=rest&only=wren', note: 'Pane on top, readout on two lines, then the copy. The text is in the page from the start, so nothing shifts as it streams.' },
      reduced: { p: 'v=s1&st=reduced&only=wren', note: 'No motion: the answer frame, all the copy, a still bird, a play button.' },
    },
    tests: [
      ['Swap', 'Pass. Wren\'s own mark (components/Projects/WrenMark.tsx, already animated) and Wren\'s own way of writing.'],
      ['Job', 'An assistant that writes to you as you watch.'],
      ['Still', 'Pass.'],
      ['Thumb', 'Pass. Nothing needs a pointer.'],
      ['Quiet', 'The stream runs once, about 1.6 s, then never again. The words keep their place from the start.'],
    ],
    objection: '"Text that types itself is the oldest trick there is, and it makes me wait to read."',
    answer: 'It is whole words fading in at Wren\'s real chunk rhythm, not a typewriter, and it is done in 1.6 s. Kept only here because this product is the one that does it. If he dislikes it, the card stands without it.',
    cost: 'About 1.5 KB gzipped (CSS and a word-reveal). Risk: low. Needs the clip re-rendered for a 548px pane (a demo-kit re-render, not a re-take).',
  },
  'p2-nettrailers': {
    kind: 'project',
    no: 'Project board 2 of 3 (for section board 1)',
    title: 'NetTrailers: a cinema strip, and one line that turns a mood into a row',
    pick: 'Shape: edge to edge, letterboxed. Gesture: the mood types, the row is named.',
    job: 'You read the product\'s whole trick in one line: a sentence goes in, a named row of films comes out. The clip shows it happening.',
    frames: {
      rest: { p: 'v=s1&st=rest&only=nt', note: 'Rest frame is the payoff: the row Gemini named and its posters. Never a black frame. The clip runs to the card\'s edges, with letterbox bars.' },
      mid: { p: 'v=s1&st=mid&only=nt&tap=.s1-nt .dots', note: 'Playing: the mood is typed in the clip and in the readout in step; the row side waits, dimmed, until the picks land.' },
      phone: { p: 'v=s1&st=rest&only=nt', note: '16:9 on a phone, thinner bars. The readout wraps: mood on one line, row on the next.' },
      reduced: { p: 'v=s1&st=reduced&only=nt', note: 'No motion: the payoff frame and the finished line. The story is readable with nothing moving.' },
    },
    tests: [
      ['Swap', 'Pass. The line is this product\'s own input and Gemini\'s own answer to it ("Plot Twists & Bad Boys", captured 2026-11-11).'],
      ['Job', 'Describe a mood, get picks.'],
      ['Still', 'Pass.'],
      ['Thumb', 'Pass. Tap the readout to replay.'],
      ['Quiet', 'The letterbox keeps the busy posters inside a calm band; the copy sits below, never over the clip.'],
    ],
    objection: '"The live app is amber now and the card is red. And the row does not say why each film was picked."',
    answer: 'Both true, both his call. Board shows the live amber UI inside today\'s red card so the clash is visible. On the live site Smart Search names the row but shows no reasons; reasons belong to "For you". The storyboard has a version for each.',
    cost: 'About 1.5 KB gzipped. Risk: low for the card. The clip is the real work: it has to be re-shot before this card is true.',
  },
  'p3-portfoliorank': {
    kind: 'project',
    no: 'Project board 3 of 3 (for section board 1)',
    title: 'PortfolioRank: the face-off beside the ladder it moves',
    pick: 'Shape: copy left, duel right. Gesture: the winner\'s row climbs on a spring.',
    job: 'You see cause and effect: a vote in the clip, and beside it a leaderboard row gaining 16 points and climbing past its neighbour.',
    frames: {
      rest: { p: 'v=s1&st=rest&only=pr', note: 'Rest: the vote has landed. Winner outlined in the clip, its row lit on the ladder, the readout shows both scores.' },
      mid: { p: 'v=s1&st=mid&only=pr', note: 'The moment of the vote: the row lifts and overshoots a little as it passes its neighbour (a spring, not an ease); the score counts up.' },
      phone: { p: 'v=s1&st=rest&only=pr', note: 'The ladder folds to three chips under the clip; the same spring moves a chip one place left.' },
      reduced: { p: 'v=s1&st=reduced&only=pr', note: 'No motion: the ladder is drawn in its after state with the +16 badge.' },
    },
    tests: [
      ['Swap', 'Pass. Head-to-head votes moving an ELO ladder is this product and no other.'],
      ['Job', 'One vote changes the ranking.'],
      ['Still', 'Pass.'],
      ['Thumb', 'Pass. The ladder is driven by the clip, not by a pointer.'],
      ['Quiet', 'One row moves once per loop, 600 ms. The copy column is on the far side of the card.'],
    ],
    objection: '"Are those real ranks? I will not ship invented numbers."',
    answer: 'They are the clip\'s own: the portfolios it shows, each starting at 1200 as the clip shows, plus 16 for each win. In the build they are read from the take the clip was cut from, so the ladder can only show what the clip shows.',
    cost: 'About 2 KB gzipped (a 30-line spring). Risk: low to medium: the ladder must stay in step with the clip when the tab sleeps or the clip is paused.',
  },
}

const want = process.argv.slice(2)
const ids = want.length ? want : Object.keys(BOARDS)
const browser = await chromium.launch()

async function shoot(id, name, f) {
  const phone = name === 'phone'
  const ctx = await browser.newContext({
    viewport: { width: phone ? 390 : (f.vw ?? 1200), height: phone ? 844 : 900 },
    deviceScaleFactor: phone ? 2 : 1.5,
    isMobile: phone,
    hasTouch: phone,
  })
  const page = await ctx.newPage()
  await page.goto(`${mock}?${f.p}`)
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1')
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await page.evaluate(() => document.fonts.ready)
  const path = `${frames}${id}-${name}.png`
  const full = await page.evaluate(() => Math.ceil(document.querySelector('.page').getBoundingClientRect().height))
  let clip = { x: 0, y: 0, width: phone ? 390 : (f.vw ?? 1200), height: full }
  if (f.crop) clip.height = Math.min(full, f.crop)
  if (f.card) {
    const top = await page.evaluate((k) => {
      const r = document.querySelector(`[data-card="${k}"]`).getBoundingClientRect()
      return r.top + scrollY
    }, f.card)
    clip.y = Math.max(0, top - (f.pad ?? 60))
    clip.height = Math.min(f.h, full - clip.y)
  }
  await page.screenshot({ path, fullPage: true, clip })
  await ctx.close()
  return { file: `frames/${id}-${name}.png`, w: clip.width, h: clip.height }
}

const LABEL = {
  rest: 'At rest, desktop',
  mid: 'Mid-interaction',
  phone: 'Phone, 390 wide',
  reduced: 'Reduced motion',
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

for (const id of ids) {
  const b = BOARDS[id]
  const shot = {}
  for (const name of Object.keys(b.frames)) shot[name] = await shoot(id, name, b.frames[name])
  const fig = (name, n) =>
    `<figure class="f f-${name}"><figcaption><b>${n}</b><span>${LABEL[name]}</span></figcaption><div class="shot"><img src="${shot[name].file}" alt=""></div><p>${esc(b.frames[name].note)}</p></figure>`
  const notes = `<aside class="notes">
      <h4>The five tests</h4>
      <dl>${b.tests.map(([k, t]) => `<dt>${k}</dt><dd>${esc(t)}</dd>`).join('')}</dl>
      <h4>The strongest objection</h4><p class="obj">${esc(b.objection)}</p><p>${esc(b.answer)}</p>
      <h4>Cost</h4><p>${esc(b.cost)}</p>
    </aside>`
  const body =
    b.kind === 'section'
      ? `<div class="lay section"><div class="col">${fig('rest', 1)}</div><div class="col">${fig('mid', 2)}<div class="pair">${fig('phone', 3)}<div class="col">${fig('reduced', 4)}${notes}</div></div></div></div>`
      : `<div class="lay project"><div class="two">${fig('rest', 1)}${fig('mid', 2)}</div><div class="three">${fig('phone', 3)}${fig('reduced', 4)}${notes}</div></div>`
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${esc(b.title)}</title>
<style>
@font-face { font-family: 'Inter'; src: url('../../app/fonts/inter-latin-wght-normal.woff2') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { width: 1600px; background: #0a101f; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; padding: 36px 36px 40px; -webkit-font-smoothing: antialiased; }
header { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: end; padding-bottom: 22px; border-bottom: 1px solid rgba(255,255,255,.1); margin-bottom: 24px; }
.no { font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .18em; text-transform: uppercase; color: #38bdf8; }
h1 { font-size: 38px; line-height: 1.1; letter-spacing: -.025em; margin-top: 12px; color: #f8fafc; }
.pick { display: inline-block; margin-top: 12px; font: 600 12px/1.4 ui-monospace, Menlo, monospace; letter-spacing: .08em; color: #0f172a; background: #7dd3fc; padding: 4px 9px; border-radius: 6px; }
.job { font-size: 17px; line-height: 1.55; color: #cbd5e1; }
.job b { color: #38bdf8; font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .18em; text-transform: uppercase; display: block; margin-bottom: 8px; }
figure { min-width: 0; }
figcaption { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font: 600 12px/1 ui-monospace, Menlo, monospace; letter-spacing: .14em; text-transform: uppercase; color: #e2e8f0; }
figcaption b { width: 22px; height: 22px; border-radius: 6px; background: #38bdf8; color: #0f172a; display: grid; place-items: center; letter-spacing: 0; }
.shot { border: 1px solid rgba(255,255,255,.14); border-radius: 10px; overflow: hidden; background: #0f172a; }
.shot img { display: block; width: 100%; }
figure p { margin-top: 8px; font-size: 13.5px; line-height: 1.5; color: #9cadc5; }
.lay.section { display: grid; grid-template-columns: 690px 1fr; gap: 26px; align-items: start; }
.col { display: flex; flex-direction: column; gap: 22px; min-width: 0; }
.pair { display: grid; grid-template-columns: 250px 1fr; gap: 26px; align-items: start; }
.lay.project { display: flex; flex-direction: column; gap: 24px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; align-items: start; }
.three { display: grid; grid-template-columns: 300px 751px 1fr; gap: 26px; align-items: start; }
.notes { border: 1px solid rgba(56,189,248,.25); background: rgba(56,189,248,.05); border-radius: 12px; padding: 16px 18px; font-size: 13px; line-height: 1.5; color: #cbd5e1; }
.notes h4 { font: 600 11px/1 ui-monospace, Menlo, monospace; letter-spacing: .16em; text-transform: uppercase; color: #38bdf8; margin: 14px 0 8px; }
.notes h4:first-child { margin-top: 0; }
.notes dl { display: grid; grid-template-columns: 52px 1fr; gap: 5px 10px; }
.notes dt { font-weight: 700; color: #f1f5f9; }
.notes .obj { color: #f8fafc; font-weight: 600; margin-bottom: 6px; }
footer { margin-top: 26px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,.1); font: 500 11.5px/1.5 ui-monospace, Menlo, monospace; color: #64748b; display: flex; justify-content: space-between; }
</style></head><body>
<header><div><p class="no">${esc(b.no)} &middot; lane B, projects showcase</p><h1>${esc(b.title)}</h1><span class="pick">${esc(b.pick)}</span></div><p class="job"><b>What the visitor gets</b>${esc(b.job)}</p></header>
${body}
<footer><span>portfolio.n8builds.dev level-up &middot; stage 1 concept board &middot; a mock, not site code &middot; stills are real frames of the clips unless tagged</span><span>preview/concepts/${id}.png</span></footer>
</body></html>`
  writeFileSync(`${root}${id}.html`, html)
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`file://${root}${id}.html`)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `${root}${id}.png`, fullPage: true })
  const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])
  console.log(id, size.join('x'))
  await ctx.close()
}
await browser.close()
