// Shared helpers for the stage 1 concept boards. Mock only: never site code.
const CELL = 52

/** mulberry32, the same small PRNG the site's HeroGrid uses. */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const lerp = (a, b, t) => a + (b - a) * t
const NAVY = [22, 40, 90]
const BLUE = [37, 99, 235]
const CYAN = [34, 211, 238]
/** The one ramp every lit cell uses: navy ember, blue, then cyan near a source. */
function heatColor(heat, tint) {
  const hot = tint || CYAN
  const mid = tint ? tint.map((v, i) => lerp(BLUE[i], v, 0.6)) : BLUE
  const h = Math.max(0, Math.min(1, heat))
  const c = h < 0.5 ? NAVY.map((v, i) => lerp(v, mid[i], h * 2)) : mid.map((v, i) => lerp(v, hot[i], (h - 0.5) * 2))
  const a = h < 0.5 ? lerp(0.8, 0.34, h * 2) : lerp(0.34, 0.3, (h - 0.5) * 2)
  return { rgb: c.map(Math.round), a }
}

/**
 * Draw the lattice and its lit cells.
 * cells: [{c, r, heat, tint?, a?}] in lattice columns and rows.
 * opts: ox, oy (lattice origin), lines (default true), sideFade (default true).
 */
function paint(canvas, W, H, cells, opts = {}) {
  const dpr = opts.dpr || 2
  canvas.width = W * dpr
  canvas.height = H * dpr
  canvas.style.width = W + 'px'
  canvas.style.height = H + 'px'
  const g = canvas.getContext('2d')
  g.scale(dpr, dpr)
  const ox = opts.ox ?? ((W / 2) % CELL) - CELL
  const oy = opts.oy ?? 0
  if (opts.lines !== false) {
    g.strokeStyle = 'rgba(255,255,255,0.055)'
    g.lineWidth = 1
    g.beginPath()
    for (let x = ox; x <= W; x += CELL) {
      g.moveTo(Math.round(x) + 0.5, 0)
      g.lineTo(Math.round(x) + 0.5, H)
    }
    for (let y = oy; y <= H; y += CELL) {
      g.moveTo(0, Math.round(y) + 0.5)
      g.lineTo(W, Math.round(y) + 0.5)
    }
    g.stroke()
  }
  for (const cell of cells) {
    const { rgb, a } = heatColor(cell.heat, cell.tint)
    const alpha = (cell.a ?? 1) * a
    const x = ox + cell.c * CELL + 1
    const y = oy + cell.r * CELL + 1
    g.save()
    if (cell.heat > 0.55) {
      g.shadowColor = `rgba(${rgb},${0.55 * (cell.a ?? 1)})`
      g.shadowBlur = 26
    }
    g.fillStyle = `rgba(${rgb},${alpha})`
    g.fillRect(x, y, CELL - 1, CELL - 1)
    g.restore()
    if (cell.heat > 0.55) {
      g.strokeStyle = `rgba(${rgb},${0.5 * (cell.a ?? 1)})`
      g.strokeRect(x + 0.5, y + 0.5, CELL - 2, CELL - 2)
    }
  }
  if (opts.sideFade !== false) {
    const edge = Math.min(320, Math.max(48, W * 0.16))
    for (const [x0, x1] of [[0, edge], [W, W - edge]]) {
      const grad = g.createLinearGradient(x0, 0, x1, 0)
      grad.addColorStop(0, 'rgba(15,23,42,1)')
      grad.addColorStop(1, 'rgba(15,23,42,0)')
      g.fillStyle = grad
      g.fillRect(Math.min(x0, x1), 0, edge, H)
    }
  }
  return { ox, oy }
}

const inRect = (x, y, r) => r && x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]

/**
 * Lit cells pooled around a source: dense and hot next to it, sparse navy
 * embers far away. `block` rects get no cells; `quiet` rects (under copy)
 * only ever get navy embers.
 */
function pool(W, H, o) {
  const rand = rng(o.seed || 8)
  const ox = o.ox ?? ((W / 2) % CELL) - CELL
  const oy = o.oy ?? 0
  const cells = []
  const cols = Math.ceil((W - ox) / CELL)
  const rows = Math.ceil((H - oy) / CELL)
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const x = ox + c * CELL + CELL / 2
      const y = oy + r * CELL + CELL / 2
      const a = rand()
      const b = rand()
      if ((o.block || []).some((k) => inRect(x, y, k))) continue
      const d = Math.max(0, Math.hypot(x - o.ex, y - o.ey) - (o.r0 || 0)) / CELL
      const f = Math.exp(-d / (o.reach || 2.2)) * (o.power ?? 1)
      const quiet = (o.quiet || []).some((k) => inRect(x, y, k))
      const p = (o.base ?? 0.06) + (quiet ? 0.1 : (o.dense ?? 0.46)) * f
      if (a > p) continue
      let heat = f * (0.45 + 0.55 * b)
      if (quiet) heat = Math.min(heat, 0.12)
      cells.push({ c, r, heat, tint: o.tint })
    }
  return cells
}

const ICONS = {
  gh: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  li: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.3v.2M11.5 16.5v-6m0 2.6c0-3.4 5-3.6 5-.2v3.6" stroke-linecap="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M18.2 2.5h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-6 6.8H1.7l7.7-8.8L1.3 2.5H8l4.7 6.2 5.5-6.2zm-1.2 17.4h1.8L7 4.4H5.1l11.9 15.5z"/></svg>',
}

const NAV = (phone) =>
  phone
    ? '<div class="nav-scrim"></div><div class="nav-pill"><span>About</span><span>Projects</span><span>Experience</span><span>Contact</span></div>'
    : '<div class="nav-logo"><img src="assets/n8.png" alt="">n8builds.dev</div><div class="nav-pill"><span>About</span><span>Projects</span><span>Experience</span><span>Contact</span></div><div class="nav-resume">Resume</div>'

const WHOAMI = (narrow) => `<div class="whoami"><div class="bar"><i style="background:rgba(248,113,113,.7)"></i><i style="background:rgba(250,204,21,.7)"></i><i style="background:rgba(74,222,128,.7)"></i><u>~/whoami</u><s>::</s>Nathan Watkins</div><div class="lines">I build AI products end to end.<br>${narrow ? 'Open to full-time, part-time or contract roles.' : 'Open to full-time, part-time or contract roles.'}</div></div>`

const LINKS = `<div class="links"><span class="ic">${ICONS.gh}</span><span class="ic">${ICONS.li}</span><span class="ic">${ICONS.x}</span><span class="res">Resume</span></div>`

const DOORS = (chips) => `<div class="doors${chips ? ' chips' : ''}">
  <div class="door"><div class="top"><img class="n8" src="assets/n8-icon.png" alt=""><div><div class="eb">I build in public</div><div class="nm">n8builds.dev</div></div><span class="arr">&#8599;</span></div><p>Try my free tools, then fork one and make it your own.</p><span class="tag"><i></i>7 builds · all open source</span></div>
  <div class="door tfp"><div class="top"><img src="assets/tfp.png" alt=""><div><div class="eb">Where I work</div><div class="nm">techforpros.com</div></div><span class="arr">&#8599;</span></div><p>Run a service business?<br>Get a website, and every lead followed up.</p><span class="tag"><i></i>For service businesses</span></div>
</div>`

/** The portrait: 'photo', 'water', or a custom inner (a canvas the board paints). */
const PORTRAIT = (kind, lit) =>
  `<div class="portrait${lit ? ' lit' : ''}" data-portrait>${kind === 'canvas' ? '<canvas data-pc></canvas>' : `<img src="assets/${kind}.jpg" alt="">`}</div>`

/** Desktop hero at 1440x900. o: eyebrow (html), portrait, lit, peek [kicker, title]. */
function heroDesktop(o = {}) {
  return `${NAV(false)}
  <div class="d-hero">
    ${o.eyebrow === undefined ? '<div class="eyebrow">Code. Create. Innovate.</div>' : o.eyebrow}
    <div class="cols">
      <div class="left">
        <h1 class="hi">Hi, I'm <em>Nathan</em></h1>
        <div class="role">Full-Stack Developer</div>
        ${WHOAMI()}
        ${LINKS}
        ${DOORS(!!o.chips)}
      </div>
      ${PORTRAIT(o.portrait || 'photo', o.lit)}
    </div>
  </div>
  ${o.peek === false ? '' : `<div class="peek"><div class="k">${(o.peek || ['Get to know me', 'About me'])[0]}</div><div class="t">${(o.peek || ['Get to know me', 'About me'])[1]}</div></div>`}`
}

/** The proposed phone hero at 390x844: everything above the fold. */
function heroPhone(o = {}) {
  return `${NAV(true)}
  <div class="p-hero">
    <div class="id">
      ${PORTRAIT(o.portrait || 'photo', o.lit)}
      <div><h1 class="hi">Hi, I'm<br><em>Nathan</em></h1><div class="role">Full-Stack Developer</div></div>
    </div>
    ${o.eyebrow || ''}
    ${WHOAMI(true)}
    ${LINKS}
    ${DOORS(true)}
    ${o.after || ''}
  </div>`
}

/**
 * Mount a frame: the mock at true size, scaled into the board.
 * Returns {stage, canvas, content} for the board to fill.
 */
function frame(host, W, H, scale, html, cls = '') {
  host.classList.add('frame')
  host.style.width = Math.round(W * scale) + 'px'
  host.style.height = Math.round(H * scale) + 'px'
  host.innerHTML = `<div class="stage ${cls}" style="width:${W}px;height:${H}px;transform:scale(${scale})"><canvas class="lat"></canvas><div class="content">${html}</div></div>`
  const stage = host.firstChild
  return { stage, canvas: stage.querySelector('canvas.lat'), content: stage.querySelector('.content') }
}

/** An element's box inside its stage, in stage pixels: [x, y, w, h]. */
function boxIn(stage, el, pad = 0) {
  const s = stage.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const k = s.width / stage.offsetWidth
  return [(r.left - s.left) / k - pad, (r.top - s.top) / k - pad, r.width / k + pad * 2, r.height / k + pad * 2]
}
