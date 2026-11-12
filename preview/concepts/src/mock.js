// Stage 1 concept mock. A sketch of the projects section, never site code.
// mock.html?v=s1|s2|s3 &st=rest|mid|reduced &only=wren|nt|pr &focus=wren|nt|pr
const q = new URLSearchParams(location.search)
const v = q.get('v') || 's1'
const st = q.get('st') || 'rest'
const only = q.get('only')
const focus = q.get('focus') || 'wren'
document.body.className = `v-${v} st-${st}`

const A = 'assets/'
const PUB = '../../../public/projects/'
const P = {
  wren: {
    cls: 'wren',
    name: 'Wren',
    sub: 'An AI assistant that researches and remembers',
    icon: PUB + 'icons/wren.svg',
    sum: 'An AI assistant you can type or talk to, that researches the web for you and remembers what you save. Try it as a guest, no sign-up: it answers as it writes.',
    hl: "Each person gets their own Durable Object on Cloudflare, with their chats, memory and daily meter in its own SQLite database, so one person's data can't be reached through another's id.",
    rest: A + 'wren-11.jpg',
    mid: A + 'wren-05.jpg',
    rgb: '255,125,77',
    k: ['you', 'wren'],
    in: 'What should I look for in an e-bike under $1,500?',
    out: 'answered as it wrote: motor, battery, brakes',
    inMid: 'What should I look for in an e-bike under $1,500?',
    outMid: 'writing',
    beat: [2, 1],
  },
  nt: {
    cls: 'nt',
    name: 'NetTrailers',
    sub: 'AI-Powered Netflix Clone',
    icon: PUB + 'icons/net-trailer.png',
    sum: 'A Netflix-style streaming app with an AI brain: describe your mood in plain language and Gemini turns it into picks, while a recommender learns your taste and explains each one.',
    hl: 'A Gemini analyzer turns a plain-language mood into a media type, genres and a vibe, behind a router that falls back to another model when one is busy, and every pick says why it surfaced.',
    rest: A + 'nt-live-picks.jpg',
    mid: A + 'nt-live-mood.jpg',
    standin: true,
    rgb: '229,9,20',
    k: ['mood', 'row'],
    in: 'a rainy Sunday heist with a twist',
    out: "Plot Twists & Bad Boys: Knives Out, The Sting, Ocean's Eleven +9",
    inMid: 'a rainy Sunday hei',
    outMid: '',
    beat: [2, 0],
  },
  pr: {
    cls: 'pr',
    name: 'Portfolio <b>Rank</b>',
    sub: 'The Developer Portfolio Leaderboard',
    icon: PUB + 'icons/portfolio-rank.png',
    sum: "2,000+ developer portfolios from Emma Bostian's open list, ranked by head-to-head votes instead of A to Z. Vote on a matchup, or add your own portfolio and see how it compares.",
    hl: 'Gemini judges portfolios head to head, so the leaderboard means something before anyone votes; then ELO takes over, with one vote per person per matchup enforced in the database.',
    credit: "Built on <u>Emma Bostian's developer-portfolios</u> list.",
    rest: A + 'pr-04.jpg',
    mid: A + 'pr-04.jpg',
    rgb: '251,191,36',
    k: ['vote', 'elo'],
    in: 'Azaan Suhail over Yeshwanth Krishna',
    out: '1216 <span class="up">+16</span> &nbsp;1184 <span class="down">-16</span>',
    inMid: 'Azaan Suhail over Yeshwanth Krishna',
    outMid: '1209 <span class="up">+9</span> &nbsp;1191 <span class="down">-9</span>',
    beat: [2, 1],
  },
}

const h = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}
const EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>'
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
const BIRD = `<svg class="bird" viewBox="0 0 32 32"><g fill="currentColor"><path class="tail" d="M7.4 17.2L4.7 6.2Q4.5 4.7 5.9 4.8Q7 4.9 7.4 6L11 14.8Z"/><ellipse cx="15.2" cy="19.2" rx="9.4" ry="6.9" transform="rotate(-18 15.2 19.2)"/><path d="M13.8 25.2v6.8M17 25v7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><g class="head"><circle cx="22" cy="13.4" r="4.3"/><path d="M25.8 12.3L29.9 13.6L25.9 14.7Z" fill="#ff7d4d"/><circle cx="23.2" cy="12.5" r=".85" fill="#0f172a"/></g></g></svg>`

const still = (p) => (st === 'mid' ? p.mid : p.rest)
const id = (p) =>
  `<div class="id"><div class="icon"><img src="${p.icon}" alt=""></div><div><h3>${p.name}</h3><p class="sub">${p.sub}</p></div></div>`
const btns = () =>
  `<div class="btns"><span class="btn go">${EXT}Live demo</span><span class="btn quiet">${BOOK}Full story</span></div>`
const ctl = () => `<span class="ctl ${st === 'reduced' ? 'play' : ''}"><i></i></span>`
const tag = (p) => (p.standin ? '<span class="standin">stand-in still from the live app: clip to be re-shot</span>' : '')
const clip = (p, ratio, extra = '') =>
  `<div class="clip ${ratio}"><img src="${still(p)}" alt="">${extra}${tag(p)}${ctl()}</div>`
function summary(p, stream) {
  if (!stream || st !== 'mid') return `<p class="sum">${p.sum}</p>`
  const words = p.sum.split(' ')
  const n = 17
  return `<p class="sum">${words.slice(0, n).join(' ')}<span class="caret-s"></span><span class="unsaid"> ${words.slice(n).join(' ')}</span></p>`
}
const copy = (p, stream) =>
  `${id(p)}${summary(p, stream)}<p class="hl"><b>What's interesting: </b>${p.hl}</p>${p.credit ? `<p class="credit">${p.credit}</p>` : ''}`
function readout(p) {
  const mid = st === 'mid'
  const inText = mid ? p.inMid : p.in
  const typing = mid && p.inMid !== p.in
  const outText = mid ? p.outMid : p.out
  const active = mid ? p.beat[1] : p.beat[0]
  const dots = [0, 1, 2].map((i) => `<i class="${i <= active ? 'on' : ''}"></i>`).join('')
  return `<div class="readout"><span class="seg"><span class="k">${p.k[0]}</span><span class="in">${inText}${typing ? '<span class="caret"></span>' : ''}</span></span><span class="arrow mid">&rarr;</span><span class="seg ${typing ? 'ghost' : ''}"><span class="k">${p.k[1]}</span><span class="out">${outText || '...'}${mid && p.cls === 'wren' ? '<span class="caret"></span>' : ''}</span></span><span class="dots">${dots}</span></div>`
}
function ladder() {
  const mid = st === 'mid'
  const rows = mid
    ? [
        ['1', 'Kunal Passan', '1216', ''],
        ['2', 'Jack Phat', '1216', ''],
        ['3', 'Yeshwanth Krishna', '1191', 'lose'],
        ['4', 'Azaan Suhail', '1209', 'win'],
        ['5', 'Hamish Williams', '1184', ''],
      ]
    : [
        ['1', 'Kunal Passan', '1216', ''],
        ['2', 'Jack Phat', '1216', ''],
        ['3', 'Azaan Suhail', '1216', 'win'],
        ['4', 'Yeshwanth Krishna', '1184', 'lose'],
        ['5', 'Hamish Williams', '1184', ''],
      ]
  return `<ol class="ladder"><li class="cap"><span>This session</span><span>ELO</span></li>${rows
    .map(
      ([n, who, e, c]) =>
        `<li class="r ${c}" ${c === 'win' && mid ? 'style="transform: translateY(-27px) scale(1.03); z-index: 2"' : ''}><span class="n">${n}</span><span class="who">${who}</span><span class="e">${e}</span>${c === 'win' ? `<span class="delta">${mid ? '+9' : '+16'}</span>` : ''}</li>`
    )
    .join('')}</ol>`
}

// ---- S1: each card takes its shape and one gesture from its product
const s1 = {
  wren: (p) =>
    `<article class="card wren s1-wren" data-card="wren"><div class="wash"></div><div class="pane">${BIRD}${clip(p, 'r32')}${readout(p)}</div><div class="side">${copy(p, true)}${btns()}</div></article>`,
  nt: (p) =>
    `<article class="card nt s1-nt" data-card="nt"><div class="wash"></div>${clip(p, 'r219')}${readout(p)}<div class="row"><div class="body">${copy(p)}</div>${btns()}</div></article>`,
  pr: (p) =>
    `<article class="card pr s1-pr" data-card="pr"><div class="wash"></div><div class="side">${copy(p)}${btns()}</div><div class="right"><div class="duel">${clip(p, 'r43')}${ladder()}</div>${readout(p)}</div></article>`,
}
// ---- S2: today's one shape; the clip in focus lights the grid, the others sleep
const s2 = (key) => {
  const p = P[key]
  const awake = st === 'reduced' || key === focus
  return `<article class="card ${p.cls} ${awake ? '' : 'asleep'}" data-card="${key}" data-rgb="${p.rgb}" data-still="${awake ? p.rest : ''}"><div class="wash"></div><div class="clip r219"><img src="${p.rest}" alt="">${tag(p)}${awake ? ctl() : '<span class="zz">wakes as you reach it</span>'}</div><div class="row"><div class="body">${copy(p)}</div>${btns()}</div></article>`
}
// ---- S3: one wall, a bento like About's
const s3 = (key, size) => {
  const p = P[key]
  return `<article class="card ${p.cls} ${size}" data-card="${key}"><div class="wash"></div>${clip(p, size === 'big' ? 'r43' : 'r169')}<div class="row"><div class="body">${copy(p)}</div>${btns()}</div></article>`
}

const page = h('<div class="page"></div>')
if (!only) {
  page.append(
    h(
      `<div class="head"><div><p class="eyebrow">Selected projects</p><h2>Building for the <span>AI-native web</span></h2></div><span class="detail">Detailed view &rarr;</span></div>`
    ),
    h(
      `<p class="blurb">AI is changing what software can do and how it gets made. Each project here puts AI to work: Wren, an assistant that researches and remembers, a recommender that learns your taste, and a leaderboard that Gemini helps rank.</p>`
    )
  )
}
const keys = only ? [only] : ['wren', 'nt', 'pr']
if (v === 's3') {
  const wall = h('<div class="wall"></div>')
  const big = q.get('big') || 'wren'
  wall.append(h(s3(big, 'big')), ...['wren', 'nt', 'pr'].filter((k) => k !== big).map((k) => h(s3(k, 'small'))))
  page.append(wall)
} else {
  const cards = h('<div class="cards"></div>')
  if (only) cards.style.marginTop = '36px'
  for (const k of keys) cards.append(h(v === 's2' ? s2(k) : s1[k](P[k])))
  page.append(cards)
}
document.body.append(page)

// A touch marker for the mid-interaction frames.
const tapOn = q.get('tap')
if (tapOn) {
  const el = document.querySelector(tapOn)
  if (el) {
    const host = el.closest('.card')
    const a = el.getBoundingClientRect()
    const b = host.getBoundingClientRect()
    const t = h('<span class="tap"></span>')
    t.style.left = `${a.left - b.left + a.width / 2 - 22}px`
    t.style.top = `${a.top - b.top + a.height / 2 - 22}px`
    host.append(t)
  }
}

// S2: the spill. Cells of the page grid around the card, lit with the clip's own colours.
if (v === 's2') {
  let seed = 7
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pageBox = page.getBoundingClientRect()
  document.querySelectorAll('.card').forEach((card, i) => {
    const src = card.dataset.still
    if (!src) return
    const spill = h('<div class="spill"></div>')
    card.prepend(spill)
    const s = spill.getBoundingClientRect()
    const c = card.getBoundingClientRect()
    const CELL = 52
    const ox = (((0 - s.left) % CELL) + CELL) % CELL
    const oy = (((0 - s.top - scrollY) % CELL) + CELL) % CELL
    let rects = ''
    const reach = pageBox.width < 600 ? 70 : 130
    for (let y = oy - CELL; y < s.height; y += CELL) {
      for (let x = ox - CELL; x < s.width; x += CELL) {
        const cx = x + CELL / 2 + s.left
        const cy = y + CELL / 2 + s.top
        const dx = Math.max(c.left - cx, 0, cx - c.right)
        const dy = Math.max(c.top - cy, 0, cy - c.bottom)
        const d = Math.hypot(dx, dy)
        const inside = d === 0
        const fall = inside ? 0 : Math.max(0, 1 - d / reach)
        const r = rand()
        if (fall <= 0 || r > (inside ? 0.3 : 0.55)) continue
        const o = Math.min(1, 1.25 * fall * (0.5 + rand() * 0.5))
        rects += `<rect x="${x + 1}" y="${y + 1}" width="${CELL - 1}" height="${CELL - 1}" fill="#fff" opacity="${o.toFixed(2)}"/>`
      }
    }
    const flat = st === 'reduced'
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}" viewBox="0 0 ${s.width} ${s.height}">${rects}</svg>`
    const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
    spill.style.maskImage = mask
    spill.style.webkitMaskImage = mask
    spill.style.maskSize = '100% 100%'
    const glow = document.createElement('div')
    glow.style.cssText = flat
      ? `position:absolute;inset:0;background:rgb(${card.dataset.rgb});opacity:.2`
      : `position:absolute;left:${c.left - s.left - 40}px;top:${c.top - s.top - 60}px;width:${c.width + 80}px;height:${c.height * 0.75 + 120}px;background:url(${src}) center/100% 100%;filter:blur(34px) saturate(2.4) brightness(1.15)`
    spill.append(glow)
  })
}
document.documentElement.dataset.ready = '1'
