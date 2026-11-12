// Stage 1 sketch code shared by map-bold.html and its fallback map-feel.html. Not site code.
//
// The behaviour, as the owner asked for it (2026-11-11, fourth round):
// - Nothing is fired by the visitor. A click or a tap launches nothing.
// - The map traces its own routes, slowly: a line drawn gently from Los
//   Angeles to a place, a quiet arrival, a hold, a slow fade. The next route
//   starts to draw as the last one starts to fade, so one is nearly always in
//   progress and never more than two are on the card. No single movement is fast.
// - Destinations come from a checked list (window.ROUTE_PLACES), shuffled, and
//   the next one is never near the last.
// - Hover (or a finger resting or dragging on a phone) is information only:
//   the nearest place lights softly and shows its name, state and distance.
//   While the visitor is looking, no new route starts; they resume after a
//   few quiet seconds. A route already being drawn simply finishes.
// - One label at a time, never on the pin.
window.MapInteract = function ({ card, W, H, now, nearest, screenOf, launch, bag, avoid, frozen, firstAt, skip }) {
  const DRAW = 3.6, HOLD = 3.0, FADE = 2.2, QUIET = 3, LINGER = 2.2 // the next starts at DRAW + HOLD: a route every 6.6 s
  const I = { hover: null, current: null, arrived: null, lastInput: -99, nextAuto: firstAt == null ? 0.8 : firstAt, launches: 0, touching: false, DRAW, HOLD, FADE }
  const label = document.createElement('div'); label.className = 'tag'; card.append(label)
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString('en-US')
  let labelFor = null, leaveAt = -1, lastPick = null
  // good spread: the next place is at least a fifth of the card away from the last one
  // (and never the visitor's own place, which already has its line)
  const far = (p) => { if (!lastPick) return true; const a = screenOf(p), b = screenOf(lastPick); return Math.hypot(a[0] - b[0], a[1] - b[1]) >= W * 0.22 }
  const pick = () => { let p = bag(); for (let k = 0; k < 16 && (p === (skip && skip()) || !far(p)); k++) p = bag(); lastPick = p; return p }
  I.setHover = (p) => { I.hover = p; I.lastInput = now() }
  I.step = () => {
    const t = now()
    if (leaveAt >= 0 && t >= leaveAt) { leaveAt = -1; I.hover = null } // a lifted finger's label lingers a moment
    if (I.current && t - I.current.t0 >= DRAW) { I.arrived = I.current } // the latest route to have reached its place
    const quiet = !I.hover && !I.touching && t - I.lastInput > QUIET
    if (quiet && t >= I.nextAuto) { I.current = launch(pick(), DRAW, HOLD, FADE); I.launches++; I.nextAuto = t + DRAW + HOLD }
    if (!quiet) I.nextAuto = Math.max(I.nextAuto, t + 1)
  }
  // ONE label: the place being looked at, else the place the current route has reached.
  I.label = () => {
    const t = now(), a = I.arrived
    let p = I.hover, kind = 'hover'
    if (!p && a) { const age = t - a.t0; if (age < DRAW + HOLD + FADE * 0.5) { p = a.p; kind = 'route' } }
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
