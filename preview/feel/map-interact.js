// Stage 1 sketch code shared by map-bold.html and its fallback map-feel.html. Not site code.
//
// The behaviour, as the owner asked for it (2026-11-11, sixth round):
// - Nothing is fired by the visitor. A click or a tap launches nothing.
// - The map traces its own routes in a steady, gentle flow: a new one starts
//   every EVERY seconds, each a thin low line drawn with a soft ease from Los
//   Angeles to a place, a small soft light on arrival, then a fade. Several
//   are alive at once, each at a different stage. Two never start together.
// - Destinations come from a checked list (window.ROUTE_PLACES), shuffled, and
//   the next one is never near the last.
// - One label at a time: the hovered place, else ONE arrival, which keeps its
//   label for a few seconds (long enough to read) before the label moves to
//   the then-newest arrival. Not every arrival is named: at this rate a label
//   that changed with every arrival could not be read.
// - Hover (or a finger resting or dragging on a phone) is information only,
//   and the flow carries on underneath it.
window.MapInteract = function ({ card, W, H, now, nearest, screenOf, launch, bag, avoid, frozen, firstAt, skip, every }) {
  const EVERY = every || 0.5            // seconds between routes: the one number to change (the owner's pick, 2026-11-11)
  const DRAW = 2.4, HOLD = 1.6, FADE = 2.0 // a route lives 6 s, so about twelve are on the card at once
  const LABEL_FOR = 2.6, LINGER = 2.2 // a label is taken by a fresh arrival and is gone before its route has faded
  const I = { hover: null, routes: [], lastInput: -99, nextAuto: firstAt == null ? 0.8 : firstAt, launches: 0, touching: false, EVERY, DRAW, HOLD, FADE }
  const label = document.createElement('div'); label.className = 'tag'; card.append(label)
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString('en-US')
  let labelFor = null, leaveAt = -1, lastPick = null, named = null, namedAt = -9
  // good spread: the next place is at least a fifth of the card away from the last one,
  // is not a place that already has a live route, and is never the visitor's own place
  const far = (p) => { if (!lastPick) return true; const a = screenOf(p), b = screenOf(lastPick); return Math.hypot(a[0] - b[0], a[1] - b[1]) >= W * 0.22 }
  const pick = () => { let p = bag(); for (let k = 0; k < 24 && (p === (skip && skip()) || !far(p) || I.routes.some((r) => r.p === p)); k++) p = bag(); lastPick = p; return p }
  I.setHover = (p) => { I.hover = p; I.lastInput = now() }
  I.step = () => {
    const t = now()
    if (leaveAt >= 0 && t >= leaveAt) { leaveAt = -1; I.hover = null } // a lifted finger's label lingers a moment
    while (I.routes.length && t - I.routes[0].t0 > DRAW + HOLD + FADE) I.routes.shift()
    if (t >= I.nextAuto) { I.routes.push(launch(pick(), DRAW, HOLD, FADE)); I.launches++; I.nextAuto = Math.max(I.nextAuto + EVERY, t + EVERY * 0.5) }
  }
  I.label = () => {
    const t = now()
    // the arrival that holds the label: kept LABEL_FOR seconds, then handed to the newest arrival
    if (!named || t - namedAt >= LABEL_FOR) { const arrived = I.routes.filter((r) => t - r.t0 >= DRAW && t - r.t0 < DRAW + 0.6); const r = arrived[arrived.length - 1]; if (r && r !== named) { named = r; namedAt = t } else if (named && t - named.t0 > DRAW + HOLD + FADE * 0.6) named = null }
    let p = I.hover, kind = 'hover'
    if (!p && named) { p = named.p; kind = 'route' }
    if (!p) { label.classList.remove('on'); labelFor = null; return }
    if (labelFor !== p) { labelFor = p; label.innerHTML = p.n + (p.s ? ', ' + p.s : '') + ' <em>· ' + fmt(p.mi) + ' mi</em>' }
    label.classList.toggle('hov', kind === 'hover')
    const [x, y] = screenOf(p), w = label.offsetWidth, h = label.offsetHeight, rects = avoid()
    const spots = [[x + 12, y - h / 2], [x - 12 - w, y - h / 2], [x - w / 2, y + 12], [x - w / 2, y - 12 - h], [x + 12, y + 10], [x - 12 - w, y + 10], [x + 12, y - h - 10], [x - 12 - w, y - h - 10]]
    const ok = ([lx, ly]) => lx >= 6 && lx + w <= W - 6 && ly >= 30 && ly + h <= H * 0.76 && !rects.some((r) => lx < r.x + r.w + 4 && lx + w > r.x - 4 && ly < r.y + r.h + 4 && ly + h > r.y - 4)
    const spot = spots.find(ok) || [Math.max(6, Math.min(W - w - 6, x + 12)), Math.max(30, y - h - 12)]
    label.style.transform = `translate(${Math.round(spot[0])}px, ${Math.round(spot[1])}px)`
    label.classList.add('on')
  }
  if (!frozen) {
    const at = (e) => { const r = card.getBoundingClientRect(); return nearest(e.clientX - r.left, e.clientY - r.top) }
    card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || I.touching) { leaveAt = -1; I.setHover(at(e)) } })
    card.addEventListener('pointerleave', () => { I.hover = null; I.touching = false })
    card.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { I.touching = true; leaveAt = -1; I.setHover(at(e)) } })
    card.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') { I.touching = false; I.lastInput = now(); leaveAt = now() + LINGER } })
    // a vertical swipe is the page scrolling (touch-action: pan-y)
    card.addEventListener('pointercancel', () => { I.touching = false; I.hover = null })
  }
  return I
}

// Where the map's own routes go. Hand-checked: one entry per metro, the state every reader expects
// (Kansas City is the Missouri one), and every part of the country represented. Data, easy to change.
window.ROUTE_PLACES = new Set('Seattle WA|Portland OR|Spokane WA|Boise ID|Sacramento CA|San Francisco CA|Phoenix AZ|Salt Lake City UT|Denver CO|Albuquerque NM|El Paso TX|Dallas TX|Austin TX|Houston TX|San Antonio TX|Oklahoma City OK|Tulsa OK|Wichita KS|Kansas City MO|Omaha NE|Des Moines IA|Minneapolis MN|Madison WI|Milwaukee WI|Chicago IL|St. Louis MO|Indianapolis IN|Detroit MI|Columbus OH|Cleveland OH|Cincinnati OH|Louisville KY|Nashville TN|Memphis TN|Little Rock AR|New Orleans LA|Birmingham AL|Atlanta GA|Charlotte NC|Raleigh NC|Richmond VA|Washington DC|Baltimore MD|Philadelphia PA|Pittsburgh PA|Buffalo NY|New York NY|Boston MA|Jacksonville FL|Orlando FL|Tampa FL|Miami FL'.split('|'))
