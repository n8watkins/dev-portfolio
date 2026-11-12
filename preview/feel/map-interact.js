// Stage 1 sketch code shared by map-bold.html and its fallback map-feel.html. Not site code.
//
// The behaviour, as the owner asked for it (2026-11-11, fourth round):
// - Nothing is fired by the visitor. A click or a tap launches nothing.
// - The map traces its own routes, ONE at a time and slowly: a line drawn
//   gently from Los Angeles to a place, a quiet arrival, a long hold, a slow
//   fade, a calm pause, then the next. Routes being traced, never something sent.
// - Hover (or a finger resting or dragging on a phone) is information only:
//   the nearest place lights softly and shows its name, state and distance.
//   While the visitor is looking, no new route starts; they resume after a
//   few quiet seconds. A route already being drawn simply finishes.
// - One label at a time, never on the pin.
window.MapInteract = function ({ card, W, H, now, nearest, screenOf, launch, bag, avoid, frozen, firstAt }) {
  const DRAW = 3.6, HOLD = 4.5, FADE = 2.5, PAUSE = 1.6, QUIET = 3, LINGER = 2.2
  const I = { hover: null, current: null, lastInput: -99, nextAuto: firstAt == null ? 0.8 : firstAt, launches: 0, touching: false, DRAW, HOLD, FADE }
  const label = document.createElement('div'); label.className = 'tag'; card.append(label)
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString('en-US')
  let labelFor = null, leaveAt = -1
  I.setHover = (p) => { I.hover = p; I.lastInput = now() }
  I.step = () => {
    const t = now()
    if (leaveAt >= 0 && t >= leaveAt) { leaveAt = -1; I.hover = null } // a lifted finger's label lingers a moment
    if (I.current && t - I.current.t0 >= DRAW + HOLD + FADE) I.current = null
    const quiet = !I.hover && !I.touching && t - I.lastInput > QUIET
    if (!I.current && quiet && t >= I.nextAuto) { I.current = launch(bag(), DRAW, HOLD, FADE); I.launches++; I.nextAuto = t + DRAW + HOLD + FADE + PAUSE }
    if (!quiet) I.nextAuto = Math.max(I.nextAuto, t + 1)
  }
  // ONE label: the place being looked at, else the place the current route has reached.
  I.label = () => {
    const t = now(), a = I.current
    let p = I.hover, kind = 'hover'
    if (!p && a) { const age = t - a.t0; if (age >= DRAW * 0.92 && age < DRAW + HOLD) { p = a.p; kind = 'route' } }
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
