// Stage 1 sketch code shared by map-feel.html (map B) and map-bold.html. Not site code.
//
// The interaction, as the owner asked for it (2026-11-11):
// - Hover (or a finger dragged across the map) picks the nearest place AT ONCE:
//   it lights, its name and distance show, a faint line previews the trip.
//   Hover alone never fires an arc.
// - A click (or lifting the finger) commits: the arc leaves on the next frame.
// - No spamming: while an arc is flying, ONE more click is remembered (the
//   latest wins) and flies when the current arc lands. A run of fast clicks
//   can never buy more than those two arcs. Any other click in that
//   time only makes the pending place blink, so it does not feel dropped.
// - With no input the map sends its own arcs, slower and calmer. They stop the
//   moment the visitor hovers or touches, and come back after a quiet while.
// - One label at a time, never on the pin.
window.MapInteract = function ({ card, W, H, now, nearest, screenOf, launch, bag, avoid, onFirstInput, frozen }) {
  const USER_FLIGHT = 0.62, AUTO_FLIGHT = 1.9, AUTO_EVERY = 4.6, AUTO_BACK_AFTER = 6, LABEL_FOR = 2.2
  const I = { hover: null, queued: null, ackT: -9, current: null, last: null, lastInput: -99, nextAuto: 0.6, launches: { user: 0, auto: 0 }, ignored: 0, touching: false }
  const label = document.createElement('div'); label.className = 'tag'; card.append(label)
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString('en-US')
  let labelFor = null, used = false

  const fire = (p, user) => { I.current = launch(p, user, user ? USER_FLIGHT : AUTO_FLIGHT); I.last = I.current; I.launches[user ? 'user' : 'auto']++ }
  const input = () => { I.lastInput = now(); if (!used) { used = true; onFirstInput && onFirstInput() } }
  I.setHover = (p) => { I.hover = p; if (p) input() }
  // A burst is a run of clicks less than 0.4 s apart. One burst can pay for two
  // arcs at most (the one flying and the one remembered), however long the
  // visitor keeps hammering; a pause resets it.
  let lastClick = -9, paid = 0
  I.commit = (p) => {
    if (!p) return
    input()
    const t = now(); if (t - lastClick > 0.4) paid = 0; lastClick = t
    if (!I.current) { if (paid < 2) { paid++; fire(p, true) } else I.ignored++; return }
    I.ackT = t
    if (p === I.current.p) { I.ignored++; return }
    if (!I.queued) { if (paid >= 2) { I.ignored++; return } paid++ }
    I.queued = p // one pending place, the latest wins
  }
  I.step = () => {
    const t = now()
    if (I.current && t - I.current.t0 >= I.current.flight) {
      I.current = null
      if (I.queued) { const p = I.queued; I.queued = null; fire(p, true) }
    }
    const quiet = !I.hover && !I.touching && !I.current && !I.queued && t - I.lastInput > AUTO_BACK_AFTER
    if (quiet && t >= I.nextAuto) { fire(bag(), false); I.nextAuto = t + AUTO_EVERY }
    if (!quiet) I.nextAuto = Math.max(I.nextAuto, t + 1.2)
  }
  // ONE label: the hovered place, else the place the latest arc is going to
  // (a visitor's arc names it at once, the map's own arcs on landing).
  I.label = () => {
    const t = now(), a = I.last
    let p = I.hover, kind = 'hover'
    if (!p && a) { const u = (t - a.t0) / a.flight; if ((a.user || u >= 0.95) && t - a.t0 < a.flight + LABEL_FOR) { p = a.p; kind = 'arc' } }
    if (!p) { label.classList.remove('on'); labelFor = null; return }
    if (labelFor !== p) { labelFor = p; label.innerHTML = p.n + ' <em>· ' + fmt(p.mi) + ' mi</em>' }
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
    card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || I.touching) I.setHover(at(e)) })
    card.addEventListener('pointerleave', () => { I.hover = null; I.touching = false })
    card.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { I.touching = true; I.setHover(at(e)) } else I.commit(at(e)) })
    card.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch' && I.touching) { I.touching = false; const p = I.hover || at(e); I.hover = null; I.commit(p) } })
    // a vertical swipe is the page scrolling (touch-action: pan-y): let go without firing
    card.addEventListener('pointercancel', () => { I.touching = false; I.hover = null })
  }
  return I
}
