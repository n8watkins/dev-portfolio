'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import { eqPose, ORDER, POSES, RANK_BASE, RANK_H, rankPose, type MarkKind } from './marks'
import styles from './marks.module.css'

const CELL = 52

// Flip timings (ms). In: about a second for the whole wave; out: about half.
const IN_FLIP = 340
const IN_WAVE = 760
const OUT_FLIP = 220
const OUT_WAVE = 280
// Idle actions: one small action per mark every 4 to 8 seconds, and never two
// marks at once (a shared lock, with a breath after each action).
const IDLE = [4000, 8000] as const
const BREATH = 2400
let lockedUntil = 0

// A hover easter egg does not play again for this long after the last one.
const HOVER_REST = 1200

const between = ([min, max]: readonly [number, number]) => min + Math.random() * (max - min)
const chance = (p: number) => Math.random() < p
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

type Slot = { i: number; j: number; el: HTMLElement | null; ch: string }
/** A pose placed on the mark's cells: `rows` with its top left at cell (x, y). */
type Bitmap = { rows: readonly string[]; x: number; y: number }

const bm = (rows: readonly string[], x = 0, y = 0): Bitmap => ({ rows, x, y })

/** Every cell (as "i,j") a mark may ever light, so a change of pose only flips existing cells. */
function cellsOf(kind: MarkKind): string[] {
  const keys = new Set<string>()
  const add = (rows: readonly string[], x = 0, y = 0) =>
    rows.forEach((line, j) =>
      [...line].forEach((ch, i) => {
        if (ch !== '.') keys.add(`${i + x},${j + y}`)
      })
    )
  if (kind === 'rank') add(rankPose([7, 7, 7]))
  else add(eqPose([7, 7, 7, 7, 7, 7]))
  return [...keys]
}

/**
 * A project's pixel mark, lit from the Projects section's grid squares in the
 * open space beside its card (wide screens only; the bitmaps are in marks.ts).
 *
 * It is snapped onto the grid: centred in the space beside the card and on the
 * card's middle, then moved to the nearest cell. Its cells flip in like a
 * split-flap board when it comes into view and flip out when it leaves, every
 * time. While on screen it does one small thing now and then (the play
 * button pauses or runs a playhead; the podium reshuffles), each made of the
 * same flips.
 *
 * Easter eggs (owner, 2026-11-25), in the same flips and never following the
 * pointer around the page: hovering a mark (or tapping it) plays its own
 * surprise: the podium races and the winner is crowned; the play button
 * presses in and plays an equaliser.
 *
 * The marks stay decorative: hidden from screen readers, nothing focusable,
 * and their pointer areas never cover a card. Reduced motion shows them still
 * and complete, with no idle actions and no easter eggs. Nothing runs while a
 * mark is off screen.
 */
export default function PixelMark({
  kind,
  rgb,
  side,
  cardRef,
}: {
  kind: MarkKind
  rgb: string
  side: 'left' | 'right'
  cardRef: React.RefObject<HTMLElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  // The pointer handlers, set by the life effect.
  const on = useRef<{ hover: () => void; unhover: () => void }>(null)
  const poses: Record<string, string[]> = POSES[kind]
  const base = poses.base
  const h = base.length
  const w = base[0].length
  const keys = useMemo(() => cellsOf(kind), [kind])
  const slots = useRef<Slot[]>([])

  // Snap onto the grid, and again whenever the row changes size.
  useEffect(() => {
    const el = ref.current
    const card = cardRef.current
    const row = el?.parentElement
    const grid = el?.closest('[data-marks-root]')?.querySelector<HTMLElement>('[data-marks-grid]')
    if (!el || !card || !row || !grid) return
    const place = () => {
      if (getComputedStyle(el).display === 'none') return
      // Layout boxes, not painted ones: the card fades up into place, and a
      // transform must not move the mark off the grid.
      const r = row.getBoundingClientRect()
      const g = grid.getBoundingClientRect()
      const lineX = g.left + g.width / 2 - r.left // a grid line, in row space
      const lineY = g.top - r.top
      const cardLeft = card.offsetLeft
      const cardRight = cardLeft + card.offsetWidth
      const [from, to] = side === 'right' ? [cardRight, row.clientWidth] : [0, cardLeft]
      const x = (from + to) / 2 - (w * CELL) / 2
      const y = card.offsetTop + card.offsetHeight / 2 - (h * CELL) / 2
      // Across, of the two nearest columns take the one that leaves the most
      // room on its tighter side, so it never crowds the card.
      const down = lineX + Math.floor((x - lineX) / CELL) * CELL
      const room = (c: number) => Math.min(c - from, to - (c + w * CELL))
      const left = room(down + CELL) > room(down) ? down + CELL : down
      const top = lineY + Math.round((y - lineY) / CELL) * CELL
      el.style.left = `${left + 1}px`
      el.style.top = `${top + 1}px`
      el.setAttribute('data-ready', '')
    }
    place()
    const resized = new ResizeObserver(place)
    resized.observe(row)
    resized.observe(grid)
    return () => resized.disconnect()
  }, [cardRef, side, w, h])

  // The life: in and out with the scroll, the idle actions and the easter eggs.
  useEffect(() => {
    const el = ref.current
    const layer = layerRef.current
    if (!el || !layer || typeof IntersectionObserver === 'undefined') return
    const cells = slots.current
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t)
        fn()
      }, ms)
      timers.add(t)
    }
    const clear = () => {
      timers.forEach(clearTimeout)
      timers.clear()
    }
    // A wait inside an action. When the mark leaves the screen its timers are
    // cleared, so an action cut short simply never resumes.
    const sleep = (ms: number) => new Promise<void>((done) => later(done, ms))
    const at = (b: Bitmap, s: Slot) => b.rows[s.j - b.y]?.[s.i - b.x] ?? '.'

    /**
     * Flips one cell to `ch`. A lit cell changing colour turns over and back
     * like a flap, unless `swap` (the equaliser's quick frames), when it just
     * changes colour.
     */
    const flip = (s: Slot, ch: string, delay: number, ms: number, swap = false) => {
      const c = s.el
      if (!c || s.ch === ch) return
      c.style.setProperty('--d', `${Math.round(delay)}ms`)
      c.style.setProperty('--f', `${ms}ms`)
      if (ch === '.') c.removeAttribute('data-lit')
      else if (s.ch === '.' || swap) {
        c.dataset.k = ch
        c.setAttribute('data-lit', '')
      } else {
        c.removeAttribute('data-lit')
        later(() => {
          // Unless a later flip has already sent it somewhere else.
          if (s.ch !== ch) return
          c.style.setProperty('--d', '0ms')
          c.dataset.k = ch
          c.setAttribute('data-lit', '')
        }, delay + ms)
      }
      s.ch = ch
    }
    /**
     * Flip to a pose; `delay` orders the wave, and `lag` holds back the cells
     * going dark so a moving part is never missing for a
     * moment. Returns when it is done.
     */
    const pose = (
      target: Bitmap,
      delay: (s: Slot) => number,
      ms: number,
      lag = 0,
      swap = false
    ) => {
      let end = 0
      for (const s of cells) {
        const ch = at(target, s)
        if (ch === s.ch) continue
        const d = delay(s) + (ch === '.' ? lag : 0)
        const twice = ch !== '.' && s.ch !== '.' && !swap
        flip(s, ch, d, ms, swap)
        end = Math.max(end, d + ms * (twice ? 2 : 1))
      }
      return end
    }

    // Sprites: cells drawn on their own, off any pose (the
    // crown), in a layer under the mark's cells.
    const sprites = new Set<HTMLElement>()
    const sprite = (k: string, i: number, j: number, ms = 160, delay = 0) => {
      const c = document.createElement('i')
      c.className = styles.cell
      c.dataset.k = k
      c.style.setProperty('--f', `${ms}ms`)
      c.style.setProperty('--d', `${delay}ms`)
      move(c, i, j)
      layer.append(c)
      sprites.add(c)
      void c.offsetWidth // start from edge on, so it flips in
      c.setAttribute('data-lit', '')
      return c
    }
    const move = (c: HTMLElement, i: number, j: number) => {
      c.style.left = `${i * CELL}px`
      c.style.top = `${j * CELL}px`
    }
    const unsprite = (c: HTMLElement, ms = 140, delay = 0) => {
      c.style.setProperty('--f', `${ms}ms`)
      c.style.setProperty('--d', `${delay}ms`)
      c.removeAttribute('data-lit')
      later(() => {
        c.remove()
        sprites.delete(c)
      }, delay + ms + 40)
    }

    const shape = (rows: readonly string[]) => bm(rows)

    // The waves: the podium from the floor, the play button left to right.
    const along = (s: Slot) => (ORDER[kind] === 'up' ? h - 1 - s.j : s.i)
    const span = ORDER[kind] === 'up' ? h : w
    const wave = (total: number) => (s: Slot) =>
      (clamp(along(s), 0, span - 1) / Math.max(1, span - 1)) * total + Math.random() * 60

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      el.setAttribute('data-still', '')
      pose(shape(base), () => 0, 0)
      return
    }

    let shown = false
    let ready = false // in, and done flipping in
    let busy = false // an action or easter egg is playing
    let epoch = 0 // bumped on every in and out, so a cut-short action stops
    let holding = false // this mark holds the shared lock
    let rank: [number, number, number] = [...RANK_BASE]
    let hovered = false // a hover waiting to play
    let hoverAt = 0 // no hover egg before this time

    const hold = () => {
      holding = true
      lockedUntil = performance.now() + 60_000
    }
    const release = (breath: number) => {
      if (!holding) return
      holding = false
      lockedUntil = performance.now() + breath
    }
    /** Plays an action; the next one waits for it. */
    const run = (task: () => Promise<void>, breath = BREATH, done?: () => void) => {
      busy = true
      hold()
      const mine = epoch
      void task().then(() => {
        if (mine !== epoch) return
        busy = false
        release(breath)
        done?.()
        next()
      })
    }

    // ---- Easter eggs on hover ----
    /** The podium races from the start line; the winner flashes and is crowned. */
    const race = async () => {
      // Down to the start line, top first.
      let ms = pose(bm(rankPose([1, 1, 1])), (s) => s.j * 35, 130)
      await sleep(ms + 200)
      const pace = [0, 1, 2].map(() => 0.4 + Math.random() * 0.45)
      const hs: [number, number, number] = [1, 1, 1]
      while (Math.max(...hs) < RANK_H) {
        hs.forEach((v, b) => {
          if (chance(pace[b])) hs[b] = Math.min(RANK_H, v + 1)
        })
        pose(bm(rankPose(hs)), () => 0, 100)
        await sleep(150)
      }
      // A photo finish goes to one of them; the others stop a cell short.
      const top = [0, 1, 2].filter((b) => hs[b] === RANK_H)
      const winner = top[Math.floor(Math.random() * top.length)]
      top.forEach((b) => b !== winner && (hs[b] = RANK_H - 1))
      ms = pose(bm(rankPose(hs)), () => 0, 100)
      rank = hs
      await sleep(ms + 120)
      const bar = cells.filter((s) => s.i === winner * 2 && s.ch !== '.')
      for (let n = 0; n < 2; n++) {
        bar.forEach((s) => flip(s, 'H', (RANK_H - 1 - s.j) * 25, 80))
        await sleep(330)
        bar.forEach((s) => flip(s, 'X', (RANK_H - 1 - s.j) * 25, 80))
        await sleep(330)
      }
      // The crown (three cells wide, a cell and a quarter tall) flips in
      // above the winner and drops, half a cell at a time, to float half a
      // cell over its bar.
      const crown = sprite('K', winner * 2 - 1, -2.75, 180)
      later(() => move(crown, winner * 2 - 1, -2.25), 260)
      later(() => move(crown, winner * 2 - 1, -1.75), 380)
      await sleep(2000)
      unsprite(crown, 180)
      await sleep(400)
    }
    /** The play button presses in, then plays: an equaliser for a moment. */
    const play = async () => {
      let ms = pose(bm(base.map((r) => r.replace(/X/g, 'd'))), () => 0, 90)
      await sleep(ms + 120)
      let hs = [7, 5, 5, 3, 3, 1]
      for (let f = 0; f < 12; f++) {
        hs = hs.map((v) => clamp(v + Math.round((Math.random() - 0.45) * 6), 1, 7))
        pose(bm(eqPose(hs)), () => 0, 70, 0, true)
        await sleep(150)
      }
      ms = pose(bm(eqPose([0, 0, 0, 0, 0, 0])), (s) => s.j * 30, 110)
      await sleep(ms + 80)
      ms = pose(bm(base), wave(260), 200)
      await sleep(ms)
    }
    /** What to do next, once nothing is playing: a hover waiting its turn. */
    const next = () => {
      if (!ready || busy) return
      if (hovered) {
        hovered = false
        if (performance.now() >= hoverAt)
          return run(
            () => (kind === 'rank' ? race() : play()),
            900,
            () => (hoverAt = performance.now() + HOVER_REST)
          )
      }
    }

    // One idle action.
    const act = async () => {
      if (kind === 'play') {
        if (chance(0.6)) {
          // Pause for a moment, then play again.
          const ms = pose(bm(poses.pause), wave(220), 200)
          later(() => pose(bm(base), wave(220), 200), ms + 1000)
          return sleep(ms * 2 + 1000)
        }
        // A playhead: a brighter column sweeps left to right.
        const lit = cells.filter((s) => s.ch !== '.')
        for (let col = 0; col < w; col++) {
          const column = lit.filter((s) => s.i === col)
          later(() => column.forEach((s) => flip(s, 'H', 0, 120)), col * 170)
          later(() => column.forEach((s) => flip(s, 'X', 0, 140)), col * 170 + 380)
        }
        return sleep(w * 170 + 700)
      }
      // The leaderboard moves: a challenger climbs to the top, the old leader
      // drops a cell or two, third place shifts a little; now and then it
      // settles back to the podium.
      const leader = rank.indexOf(RANK_H)
      let target: [number, number, number]
      if (chance(0.3) && rank.join() !== RANK_BASE.join()) target = [...RANK_BASE]
      else {
        const others = [0, 1, 2].filter((b) => b !== leader)
        const challenger = others[Math.floor(Math.random() * 2)]
        const third = others.find((b) => b !== challenger)!
        target = [...rank]
        target[challenger] = RANK_H
        target[leader] = RANK_H - (chance(0.5) ? 1 : 2)
        const t = rank[third] + (chance(0.5) ? 0 : chance(0.5) ? 1 : -1)
        target[third] = Math.min(target[leader] - 1, Math.max(2, t))
      }
      // Bars that grow flip on from the bottom up; bars that shrink, top down.
      const from = rank
      rank = target
      return sleep(
        pose(
          bm(rankPose(target)),
          (s) => {
            const b = s.i / 2
            const grows = target[b] > from[b]
            const k = grows ? RANK_H - from[b] - 1 - s.j : s.j - (RANK_H - from[b])
            return Math.abs(k) * 110
          },
          200
        )
      )
    }

    let idle: ReturnType<typeof setTimeout> | undefined
    const schedule = (ms: number) => {
      clearTimeout(idle)
      idle = setTimeout(tick, ms)
    }
    const tick = () => {
      if (!ready || busy || document.hidden) return schedule(between([2000, 4000]))
      const t = performance.now()
      if (t < lockedUntil) return schedule(lockedUntil - t + between([600, 2400]))
      run(act, BREATH, () => schedule(between(IDLE)))
    }

    const enter = () => {
      shown = true
      epoch++
      busy = false
      clear()
      sprites.forEach((c) => c.remove())
      sprites.clear()
      hovered = false
      const ms = pose(kind === 'rank' ? bm(rankPose(rank)) : shape(base), wave(IN_WAVE), IN_FLIP)
      later(() => {
        ready = true
        // Flipped in and ready to play (tests wait for it).
        el.setAttribute('data-in', '')
        schedule(between([1500, 4000]))
      }, ms)
    }
    const leave = () => {
      shown = false
      ready = false
      el.removeAttribute('data-in')
      epoch++
      busy = false
      release(0)
      clearTimeout(idle)
      clear()
      sprites.forEach((c) => unsprite(c, OUT_FLIP))
      pose(bm(Array(h).fill('.'.repeat(w))), wave(OUT_WAVE), OUT_FLIP)
      // Mid-action cells may be lit in another colour: every cell flips out.
      for (const s of cells) flip(s, '.', Math.random() * OUT_WAVE, OUT_FLIP)
    }

    on.current = {
      hover: () => {
        if (!ready) return
        hovered = true
        next()
      },
      unhover: () => {
        hovered = false
      },
    }

    // In once most of it is on screen, out once nearly all of it has gone:
    // the gap between the two keeps it from flickering at the edge.
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        if (!shown && e.intersectionRatio >= 0.6) enter()
        else if (shown && e.intersectionRatio <= 0.1) leave()
      },
      { threshold: [0, 0.1, 0.35, 0.6, 1] }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      epoch++
      release(0)
      clear()
      clearTimeout(idle)
      sprites.forEach((c) => c.remove())
      on.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-mark={kind}
      className={`${styles.mark} ${styles[kind]}`}
      style={{ '--a': rgb, width: w * CELL, height: h * CELL } as React.CSSProperties}
    >
      {/* The crown: under the mark's own cells. */}
      <div ref={layerRef} className="contents" />
      {keys.map((key, n) => {
        const [i, j] = key.split(',').map(Number)
        const ch = base[j]?.[i] ?? '.'
        return (
          <i
            key={key}
            ref={(c) => {
              slots.current[n] = { i, j, el: c, ch: slots.current[n]?.ch ?? '.' }
            }}
            className={styles.cell}
            data-k={ch === '.' ? 'X' : ch}
            style={{ left: i * CELL, top: j * CELL }}
          />
        )
      })}
      {kind === 'rank' && (
        // Room for the crown: the grid's own lit cells keep off it.
        <span
          className={styles.zone}
          data-grid-avoid=""
          style={{ left: -CELL, top: -3 * CELL, width: (w + 2) * CELL, height: 3 * CELL }}
        />
      )}
      {/* The mark's own box: hovering it (or tapping it) plays its easter
          egg. A tap's pointer leaves at once, so only a mouse or pen leaving
          drops a hover that is still waiting its turn. */}
      <div
        className={`${styles.zone} ${styles.core}`}
        data-core=""
        onPointerEnter={() => on.current?.hover()}
        onPointerLeave={(e) => e.pointerType !== 'touch' && on.current?.unhover()}
      />

    </div>
  )
}
